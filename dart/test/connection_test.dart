import 'dart:convert';
import 'dart:typed_data';

import 'package:tenon_protocol/connection.dart';
import 'package:tenon_protocol/src/connection/noise.dart';
import 'package:tenon_protocol/src/connection/records.dart';
import 'package:tenon_protocol/tenon_protocol.dart';
import 'package:test/test.dart';

import 'fixtures.dart';

typedef Json = Map<String, Object?>;

Uint8List fromHex(Object? hex) {
  final text = hex! as String;
  return Uint8List.fromList([for (var i = 0; i < text.length; i += 2) int.parse(text.substring(i, i + 2), radix: 16)]);
}

String toHex(Uint8List bytes) => [for (final byte in bytes) byte.toRadixString(16).padLeft(2, '0')].join();

final isNoiseError = throwsA(isA<NoiseProtocolException>());

void main() {
  final vector = fixture('connection/tenon-v1.json')! as Json;
  final link = vector['link']! as String;
  final secretKey = fromHex(vector['clientStaticSecretHex']);
  final hello = ClientHello.fromJson(jsonDecode(vector['clientPayload']! as String));

  test('固定向量的公钥和 PSK 一致', () {
    expect(toHex(publicKeyOf(secretKey)), vector['clientPublicHex']);
    expect(toHex(derivePairingPsk(fromHex(vector['secretHex']))), vector['pskHex']);
  });

  group('Cacophony 向量', () {
    for (final json in (fixture('connection/cacophony.json')! as List).cast<Json>()) {
      test(json['protocol_name'], () {
        final psks = json['init_psks'] as List?;
        final handshake = InitiatorHandshake(
          staticSecretKey: fromHex(json['init_static']),
          remoteStatic: fromHex(json['init_remote_static']),
          prologue: fromHex(json['init_prologue']),
          psk: psks == null ? null : fromHex(psks.single),
          ephemeralSecretKey: fromHex(json['init_ephemeral']),
        );
        final [first, second, ...rest] = (json['messages']! as List).cast<Json>();
        expect(toHex(handshake.writeMessage(fromHex(first['payload']))), first['ciphertext']);
        expect(toHex(handshake.readMessage(fromHex(second['ciphertext']))), second['payload']);
        expect(toHex(handshake.handshakeHash), json['handshake_hash']);
        final keys = handshake.split();
        for (final (i, message) in rest.indexed) {
          if (i.isEven) {
            expect(toHex(keys.send.encrypt(const [], fromHex(message['payload']))), message['ciphertext']);
          } else {
            expect(toHex(keys.receive.decrypt(const [], fromHex(message['ciphertext']))), message['payload']);
          }
        }
      });
    }
  });

  group('Tenon 连接向量', () {
    ClientHandshake start(Json json, {String? deviceId}) => json['pattern'] == 'IKpsk1'
        ? ClientHandshake.pair(
            PairingLink.parse(link),
            hello: hello,
            secretKey: secretKey,
            ephemeralSecretKey: fromHex(json['clientEphemeralSecretHex']),
          )
        : ClientHandshake.reconnect(
            deviceId: deviceId ?? vector['deviceId']! as String,
            publicKey: fromHex(vector['hostPublicHex']),
            hello: hello,
            secretKey: secretKey,
            ephemeralSecretKey: fromHex(json['clientEphemeralSecretHex']),
          );

    for (final json in (vector['handshakes']! as List).cast<Json>()) {
      test('${json['pattern']} 逐字节一致', () {
        final handshake = start(json);
        expect(toHex(handshake.firstMessage), json['firstWireHex']);
        final (host, session) = handshake.finish(fromHex(json['secondWireHex']));
        expect(host.toJson(), jsonDecode(vector['hostPayload']! as String));
        expect(toHex(session.seal(utf8.encode(vector['hello']! as String))), json['helloWireHex']);
        expect(utf8.decode(session.open(fromHex(json['welcomeWireHex']))), vector['welcome']);
        session.close();
        expect(() => session.seal(Uint8List(1)), isNoiseError);
      });

      test('${json['pattern']} 回复被篡改时拒绝，且不能重试', () {
        final handshake = start(json);
        final reply = fromHex(json['secondWireHex']);
        final tampered = Uint8List.fromList(reply)..last ^= 1;
        expect(() => handshake.finish(tampered), isNoiseError);
        expect(() => handshake.finish(reply), isNoiseError);
      });
    }

    test('重连时核对电脑身份', () {
      final json = (vector['handshakes']! as List).cast<Json>().firstWhere((entry) => entry['pattern'] == 'IK');
      expect(() => start(json, deviceId: 'other').finish(fromHex(json['secondWireHex'])), isNoiseError);
    });

    test('拒绝低阶公钥', () {
      expect(
        () => ClientHandshake.reconnect(deviceId: 'h', publicKey: Uint8List(32), hello: hello, secretKey: secretKey),
        isNoiseError,
      );
    });
  });

  group('配对链接', () {
    test('解析固定链接', () {
      final parsed = PairingLink.parse(link);
      expect(parsed.deviceId, vector['deviceId']);
      expect(toHex(parsed.publicKey), vector['hostPublicHex']);
      expect(toHex(parsed.secret), vector['secretHex']);
      expect(parsed.addresses, vector['addresses']);
    });

    test('拒绝歧义参数、非规范编码、空地址和非法主机或端口', () {
      final base = link.split('&addr=').first;
      final pk = Uri.parse(link).queryParameters['pk']!;
      for (final invalid in [
        link.replaceFirst('tenon', 'https'),
        link.replaceFirst('v=1', 'v=2'),
        '$link#fragment',
        '$link&id=x',
        '$link&v=1',
        '$link&pk=$pk',
        '$link&extra=x',
        link.replaceFirst('host-lab', ''),
        link.replaceFirst('host-lab', '%00'),
        base,
        link.replaceFirst(pk, '$pk='),
        link.replaceFirst(pk, pk.substring(1)),
        link.replaceFirst('secret=', 'secret=*'),
        link.replaceFirst('ODw&', 'ODx&'),
        link.replaceFirst('&secret=', '&foo='),
        for (final address in [
          '',
          'host',
          'a:0',
          'a:65536',
          'a:-1',
          'a:4.5',
          'user@a:443',
          'a:4/path',
          'ws://a:4',
          'foo..local:80',
          '127.1:80',
          '999.1.2.3:80',
          '::1:8080',
          '[:::1]:80',
        ])
          '$base&addr=${Uri.encodeQueryComponent(address)}',
      ]) {
        expect(() => PairingLink.parse(invalid), throwsFormatException, reason: invalid);
      }
    });

    test('可以带 relay 和路由，此时允许没有地址', () {
      final relay = vector['relay']! as Json;
      final url = relay['url']! as String;
      final routeId = relay['routeId']! as String;
      final full = relay['link']! as String;
      final both = PairingLink.parse(full);
      expect(both.addresses, vector['addresses']);
      expect((both.relay?.url, both.relay?.routeId), (url, routeId));
      final only = PairingLink.parse(relay['relayOnlyLink']! as String);
      final web = (relay['relayOnlyLink']! as String).replaceFirst('tenon://pair?', 'https://app.tenon.fans/pair#');
      expect(PairingLink.parse(web).secret, only.secret);
      expect(() => PairingLink.parse(web.replaceFirst('.fans/', '.fans.invalid/')), throwsFormatException);
      expect(() => PairingLink.parse(link.replaceFirst('tenon://pair?', 'https://app.tenon.fans/pair#')), throwsFormatException);
      expect(only.addresses, isEmpty);
      expect((only.relay?.url, only.relay?.routeId), (url, routeId));
      expect(PairingLink.parse(link).relay, isNull);

      final route = '&route=$routeId';
      String withRelay(String address) => '$link&relay=${Uri.encodeQueryComponent(address)}$route';
      for (final address in [
        'wss://a',
        'wss://[2001:db8::1]:443',
        'ws://127.0.0.1:8787',
        'ws://localhost',
        'ws://[::1]:1',
      ]) {
        expect(PairingLink.parse(withRelay(address)).relay?.url, address);
      }
      for (final invalid in [
        '$link&relay=${Uri.encodeQueryComponent(url)}',
        '$link$route',
        '$full$route',
        '$full&relay=wss%3A%2F%2Fa',
        full.replaceFirst(route, '&route='),
        full.substring(0, full.length - 1),
        '${full.substring(0, full.length - 1)}b',
        full.replaceFirst('rt-b', 'rt-B'),
        for (final address in relay['invalidUrls']! as List) withRelay(address as String),
      ]) {
        expect(() => PairingLink.parse(invalid), throwsFormatException, reason: invalid);
      }
    });
  });

  group('加密帧', () {
    CipherState keyed() => CipherState()..initializeKey(Uint8List(32));

    for (final length in [0, 1, maxChunkBytes, maxChunkBytes + 1, maxFrameBytes]) {
      test('往返 $length 字节', () {
        final frame = Uint8List(length)..fillRange(0, length, 42);
        final send = keyed();
        final record = encodeRecord(frame, send);
        expect(record.length, recordLength(length));
        final receive = keyed();
        expect(decodeRecord(record, receive), frame);
        expect(receive.counter, send.counter);
      });
    }

    test('拒绝过大、截断、拼接、重放及篡改', () {
      final send = keyed();
      final frame = Uint8List(maxChunkBytes * 2 + 1);
      final first = encodeRecord(frame, send);
      final second = encodeRecord(frame, send);
      final one = recordLength(maxChunkBytes);
      for (final bad in [
        Uint8List(0),
        first.sublist(0, one),
        first.sublist(0, first.length - 1),
        Uint8List.fromList([...first, ...second]),
        second,
        Uint8List.fromList(first)..[one + 3] ^= 1,
        Uint8List(recordLength(maxFrameBytes) + 1),
      ]) {
        expect(() => decodeRecord(bad, keyed()), isNoiseError);
      }
      final receive = keyed();
      decodeRecord(first, receive);
      expect(() => decodeRecord(first, receive), isNoiseError);
      expect(() => encodeRecord(Uint8List(maxFrameBytes + 1), send), isNoiseError);
    });

    test('认证通过也拒绝错误的类型、标志、总长度和分片边界', () {
      for (final [kind, flags, total, size] in [
        [0, 3, 1, 1],
        [1, 7, 1, 1],
        [1, 1, 1, 1],
        [1, 2, 1, 1],
        [1, 3, 0xffffffff, 1],
        [1, 3, 5, 1],
        [1, 3, maxChunkBytes + 1, maxChunkBytes + 1],
      ]) {
        final plaintext = Uint8List(6 + size)
          ..[0] = kind
          ..[1] = flags;
        ByteData.sublistView(plaintext).setUint32(2, total);
        final ciphertext = keyed().encrypt(const [], plaintext);
        final record = Uint8List(2 + ciphertext.length)..setAll(2, ciphertext);
        ByteData.sublistView(record).setUint16(0, ciphertext.length);
        expect(() => decodeRecord(record, keyed()), isNoiseError);
      }
    });
  });
}
