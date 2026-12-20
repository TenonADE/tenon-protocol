import { afterEach, describe, expect, it, vi } from "vitest";
import vector from "../../fixtures/connection/tenon-v1.json" with { type: "json" };
import {
  ConnectionRejected, HandshakeState, MAX_FRAME_BYTES, NoiseProtocolError, PairingOffer, SecureChannel,
  encodePairingLink, generateKeyPair, parsePairingLink,
} from "../src/connection/index.js";
import type { BinaryTransport, ClientPeer, HostPeer } from "../src/connection/index.js";
import { PROTOCOL_VERSIONS } from "../src/index.js";

const fromHex = (s: string) => Buffer.from(s, "hex");
const hex = (data: Uint8Array) => Buffer.from(data).toString("hex");
const hostKey = fromHex(vector.hostPublicHex);
const clientKey = fromHex(vector.clientPublicHex);
const trustedHost = { deviceId: vector.deviceId, publicKey: hostKey };
const offerForHost = () => new PairingOffer({ ...trustedHost, addresses: vector.addresses });
const hello = Buffer.from(vector.hello);
const welcome = Buffer.from(vector.welcome);

function endpoint() {
  const sent: Uint8Array[] = [];
  let receive: ((data: Uint8Array) => void) | undefined;
  const transport: BinaryTransport = {
    send(bytes) { sent.push(bytes); },
    onMessage(listener) {
      receive = listener;
      return () => { receive = undefined; };
    },
  };
  return {
    transport, sent,
    deliver(bytes: Uint8Array) { receive?.(bytes); },
    onError: vi.fn<(error: Error) => void>(),
    onFrame: vi.fn<(frame: Uint8Array) => void>(),
  };
}

function hostSetup() {
  const saved = new Map<string, Uint8Array>();
  const offer = offerForHost();
  return {
    saved, offer,
    current: vi.fn((): PairingOffer | undefined => offer),
    remember: vi.fn((peer: ClientPeer) => {
      saved.set(peer.clientId, peer.publicKey);
      return true;
    }),
    isTrusted: vi.fn((peer: ClientPeer) => {
      const key = saved.get(peer.clientId);
      return key !== undefined && Buffer.from(key).equals(peer.publicKey);
    }),
  };
}

function connect(setup: ReturnType<typeof hostSetup>, options: {
  link?: string;
  host?: Pick<HostPeer, "deviceId" | "publicKey">;
  clientSecret?: Uint8Array;
  versions?: { min: number; max: number };
  hostVersions?: { min: number; max: number };
} = {}) {
  const host = { ...endpoint(), onReady: vi.fn<(client: ClientPeer) => void>() };
  const client = { ...endpoint(), onReady: vi.fn<(host: HostPeer) => void>() };
  const server = new SecureChannel(host.transport, {
    role: "host", deviceId: vector.deviceId, name: "主机", staticSecretKey: fromHex(vector.hostStaticSecretHex),
    pairing: setup, isTrusted: setup.isTrusted, versions: options.hostVersions,
    onFrame: host.onFrame, onReady: host.onReady, onError: host.onError,
  });
  const desktop = new SecureChannel(client.transport, {
    role: "client", clientId: "client-01", name: "桌面", versions: options.versions,
    staticSecretKey: options.clientSecret ?? fromHex(vector.clientStaticSecretHex),
    ...(options.link ? { pairingLink: options.link } : { trustedHost: options.host ?? trustedHost }),
    onFrame: client.onFrame, onReady: client.onReady, onError: client.onError,
  });
  server.start();
  desktop.start();
  function handshake() {
    host.deliver(client.sent[0]);
    if (host.sent.length) client.deliver(host.sent[0]);
    else desktop.close(); // WebSocket 适配器将对端断开通知给通道。
  }
  return { host, client, server, desktop, handshake };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Tenon 固定向量", () => {
  it.each(vector.handshakes)("$pattern 从链接到 WebSocket 密文逐字节一致", (v) => {
    const pairing = v.pattern === "IKpsk1";
    // 只固定配对秘密和两次临时密钥生成，Noble 内部仍使用系统随机源。
    const rng = vi.spyOn(crypto, "getRandomValues");
    function nextSecret(input: string) {
      rng.mockImplementationOnce((target) => {
        expect(target).toBeInstanceOf(Uint8Array);
        (target as Uint8Array).set(fromHex(input));
        return target;
      });
    }
    nextSecret(vector.secretHex);
    const setup = hostSetup();
    expect(setup.offer.link).toBe(vector.link);
    if (!pairing) setup.saved.set("client-01", clientKey);
    nextSecret(v.clientEphemeralSecretHex);
    // 连接格式向量固定了当时载荷里的业务版本，不随当前支持区间改变。
    const { versions } = JSON.parse(vector.clientPayload);
    const c = connect(setup, { link: pairing ? vector.link : undefined, versions, hostVersions: versions });
    nextSecret(v.hostEphemeralSecretHex);
    c.handshake();
    expect(hex(c.client.sent[0])).toBe(v.firstWireHex);
    expect(hex(c.host.sent[0])).toBe(v.secondWireHex);
    c.desktop.sendFrame(hello);
    c.server.sendFrame(welcome);
    expect(hex(c.client.sent[1])).toBe(v.helloWireHex);
    expect(hex(c.host.sent[1])).toBe(v.welcomeWireHex);
    c.host.deliver(c.client.sent[1]);
    c.client.deliver(c.host.sent[1]);

    const responder = new HandshakeState({
      role: "responder", staticSecretKey: fromHex(vector.hostStaticSecretHex),
      ephemeralSecretKey: fromHex(v.hostEphemeralSecretHex), prologue: fromHex(v.prologueHex),
      psk: pairing ? fromHex(vector.pskHex) : undefined,
    });
    expect(hex(c.client.sent[0].subarray(0, 2))).toBe(v.prefixHex);
    const payload = responder.readMessage(c.client.sent[0].subarray(2));
    expect(Buffer.from(payload).toString()).toBe(vector.clientPayload);
    expect(hex(responder.writeMessage(Buffer.from(vector.hostPayload)))).toBe(v.secondWireHex);
    expect(hex(responder.handshakeHash())).toBe(v.handshakeHashHex);

    if (!pairing) {
      const { length, ciphertextLengths, wireBase64url } = vector.fragmented;
      const frame = Buffer.alloc(length);
      for (let i = 0; i < length; i++) frame[i] = i & 255;
      c.desktop.sendFrame(frame);
      const wire = Buffer.from(c.client.sent[2]);
      expect(wire.toString("base64url")).toBe(wireBase64url);
      expect([wire.readUInt16BE(), wire.readUInt16BE(2 + wire.readUInt16BE())]).toEqual(ciphertextLengths);
      c.host.deliver(wire);
      expect(frame.equals(c.host.onFrame.mock.calls[1][0])).toBe(true);
    }
  });
});

describe("SecureChannel", () => {
  it("配对记住双方静态公钥，随后走普通 IK，在通道内交换 Hello 和 Welcome", () => {
    const versions = PROTOCOL_VERSIONS;
    const hello = Buffer.from(JSON.stringify({ type: "Hello", versions }));
    const welcome = Buffer.from(JSON.stringify({ type: "Welcome", versions, version: versions.max }));
    const setup = hostSetup();
    const first = connect(setup, { link: setup.offer.link });
    expect(() => first.desktop.sendFrame(hello)).toThrow("not ready");
    first.handshake();
    expect(setup.isTrusted).not.toHaveBeenCalled();
    expect(setup.remember).toHaveBeenCalledOnce();
    expect(clientKey.equals(setup.saved.get("client-01")!)).toBe(true);
    const peer = first.client.onReady.mock.calls[0][0];
    expect(peer.deviceId).toBe(trustedHost.deviceId);
    expect(hostKey.equals(peer.publicKey)).toBe(true);
    first.desktop.close();
    first.server.close();

    const { client, host, server, desktop, handshake } = connect(setup, { host: peer });
    handshake();
    expect(setup.isTrusted).toHaveBeenCalledOnce();
    expect(setup.current).toHaveBeenCalledOnce();
    expect(setup.remember).toHaveBeenCalledOnce();
    expect(host.onReady).toHaveBeenCalledOnce();
    expect(host.onReady.mock.calls[0][0].versions).toStrictEqual(versions);
    expect(client.onReady).toHaveBeenCalledOnce();
    desktop.sendFrame(hello);
    host.deliver(client.sent[1]);
    server.sendFrame(welcome);
    client.deliver(host.sent[1]);
    expect(hello.equals(host.onFrame.mock.calls[0][0])).toBe(true);
    expect(welcome.equals(client.onFrame.mock.calls[0][0])).toBe(true);
    const max = Buffer.alloc(MAX_FRAME_BYTES, "Tenon");
    desktop.sendFrame(max);
    expect(client.sent[2]).toHaveLength(MAX_FRAME_BYTES + 64 * 24);
    host.deliver(client.sent[2]);
    expect(max.equals(host.onFrame.mock.calls[1][0])).toBe(true);
    expect(() => desktop.sendFrame(Buffer.alloc(MAX_FRAME_BYTES + 1))).toThrow(NoiseProtocolError);
    expect(() => desktop.sendFrame(hello)).toThrow("not ready");
  });

  it("首包带错配对秘密不消耗邀请，也不降级到普通 IK", () => {
    const setup = hostSetup();
    const link = parsePairingLink(setup.offer.link);
    link.secret[0] ^= 1;
    const bad = connect(setup, { link: encodePairingLink(link) });
    bad.handshake();
    expect(bad.host.onError).toHaveBeenCalledWith(expect.any(NoiseProtocolError));
    expect(bad.host.sent).toHaveLength(0);
    expect(bad.client.onReady).not.toHaveBeenCalled();
    expect(setup.isTrusted).not.toHaveBeenCalled();
    expect(setup.saved.size).toBe(0);
    connect(setup, { link: setup.offer.link }).handshake();
    expect(setup.remember).toHaveBeenCalledOnce();
  });

  it("两条连接同时拿到链接，只有一条能占用它", () => {
    const setup = hostSetup();
    const link = setup.offer.link;
    const a = connect(setup, { link });
    const b = connect(setup, { link, clientSecret: generateKeyPair().secretKey });
    a.handshake();
    b.handshake();
    expect(setup.remember).toHaveBeenCalledOnce();
    expect(a.client.onReady).toHaveBeenCalledOnce();
    expect(b.client.onError).toHaveBeenCalledWith(new ConnectionRejected("pairing_used"));
    expect(b.host.onReady).not.toHaveBeenCalled();
    expect(b.client.onReady).not.toHaveBeenCalled();
    expect(() => b.desktop.sendFrame(hello)).toThrow("not ready");
  });

  it("按首包到达时刻判断五分钟期限，过期时返回经过认证的原因", () => {
    vi.useFakeTimers();
    const setup = hostSetup();
    const pending = connect(setup, { link: setup.offer.link });
    expect(setup.offer.expiresAt - Date.now()).toBe(300_000);
    vi.advanceTimersByTime(300_000);
    pending.handshake();
    expect(pending.client.onError).toHaveBeenCalledWith(new ConnectionRejected("pairing_expired"));
    expect(setup.saved.size).toBe(0);
  });

  it("即使客户端 ID 相同也拒绝未受信的公钥", () => {
    const setup = hostSetup();
    setup.saved.set("client-01", generateKeyPair().publicKey);
    const c = connect(setup);
    c.handshake();
    expect(c.client.onError).toHaveBeenCalledWith(new ConnectionRejected("unknown_client"));
    expect(c.host.onReady).not.toHaveBeenCalled();
    expect(c.client.onReady).not.toHaveBeenCalled();
    expect(setup.current).not.toHaveBeenCalled();
  });

  it("拒绝无交集的协议版本，不建立信任也不消耗配对机会", () => {
    const setup = hostSetup();
    const link = setup.offer.link;
    const c = connect(setup, { link, versions: { min: 1, max: 3 } });
    c.handshake();
    expect(c.client.onError).toHaveBeenCalledWith(new ConnectionRejected("version"));
    expect(setup.saved.size).toBe(0);
    connect(setup, { link }).handshake();
    expect(setup.saved.size).toBe(1);
  });

  it("主机公钥不匹配时首包认证失败，客户端中止且不会发送业务数据", () => {
    const setup = hostSetup();
    const c = connect(setup, { host: { ...trustedHost, publicKey: generateKeyPair().publicKey } });
    c.handshake();
    expect(c.host.onError).toHaveBeenCalledWith(expect.any(NoiseProtocolError));
    expect(setup.isTrusted).not.toHaveBeenCalled();
    expect(c.client.onReady).not.toHaveBeenCalled();
    expect(() => c.desktop.sendFrame(hello)).toThrow("not ready");
    expect(() => c.desktop.start()).toThrow("cannot start");
    expect(c.client.sent).toHaveLength(1);
  });

  it("主机身份更换或应答被改写时客户端中止", () => {
    for (const changeId of [true, false]) {
      const setup = hostSetup();
      setup.saved.set("client-01", clientKey);
      const c = connect(setup, { host: changeId ? { ...trustedHost, deviceId: "other" } : trustedHost });
      c.host.deliver(c.client.sent[0]);
      if (!changeId) c.host.sent[0][0] ^= 1;
      c.client.deliver(c.host.sent[0]);
      expect(c.client.onReady).not.toHaveBeenCalled();
      expect(c.client.onError).toHaveBeenCalledWith(expect.any(NoiseProtocolError));
      expect(() => c.desktop.sendFrame(hello)).toThrow("not ready");
    }
  });

  it("拒绝被篡改的模式、已撤回的邀请和未能保存信任的配对", () => {
    for (const failure of ["mode", "cancel", "save"]) {
      const setup = hostSetup();
      const c = connect(setup, { link: setup.offer.link });
      if (failure === "mode") c.client.sent[0][1] = 0;
      if (failure === "cancel") setup.current.mockReturnValue(undefined);
      if (failure === "save") setup.remember.mockReturnValue(false);
      c.handshake();
      expect(c.host.onReady).not.toHaveBeenCalled();
      expect(c.client.onReady).not.toHaveBeenCalled();
      expect(setup.saved.size).toBe(0);
    }
  });

  it.each(["tamper", "reorder", "replay", "reflect"])("记录异常 %s 时永久关闭，后续帧不交付", (bad) => {
    const setup = hostSetup();
    const { desktop, server, client, host, handshake } = connect(setup, { link: setup.offer.link });
    handshake();
    desktop.sendFrame(Buffer.alloc(16385, 7));
    desktop.sendFrame(hello);
    server.sendFrame(welcome);
    const first = client.sent[1];
    if (bad === "replay") host.deliver(first);
    if (bad === "tamper") first[first.length - 1] ^= 1;
    host.deliver(bad === "reorder" ? client.sent[2] : bad === "reflect" ? host.sent[1] : first);
    host.deliver(client.sent[2]);
    expect(host.onFrame).toHaveBeenCalledTimes(bad === "replay" ? 1 : 0);
    expect(host.onError).toHaveBeenCalledOnce();
    expect(() => server.sendFrame(welcome)).toThrow("not ready");
  });
});
