// 由 pnpm gen 根据 schema/v1 生成，请勿手改。
// dart format off
// ignore_for_file: unintended_html_in_doc_comment

import '../json.dart';

sealed class Message {
  factory Message.fromJson(Object? json) => switch (tagOf(json)) {
    'Hello' => Hello.fromJson(json),
    'Welcome' => Welcome.fromJson(json),
    'Reject' => Reject.fromJson(json),
    'Request' => Request.fromJson(json),
    'Response' => Response.fromJson(json),
    'Error' => Error.fromJson(json),
    'Cancel' => Cancel.fromJson(json),
    'DeviceUpdated' => DeviceUpdated.fromJson(json),
    'PartnersUpdated' => PartnersUpdated.fromJson(json),
    'ArtifactUpdated' => ArtifactUpdated.fromJson(json),
    'TodoUpdated' => TodoUpdated.fromJson(json),
    'NoteUpdated' => NoteUpdated.fromJson(json),
    'HostRoutes' => HostRoutes.fromJson(json),
    'RuntimeUpdated' => RuntimeUpdated.fromJson(json),
    'ListChanged' => ListChanged.fromJson(json),
    'SessionsDeleted' => SessionsDeleted.fromJson(json),
    'ActivityUpdated' => ActivityUpdated.fromJson(json),
    'StreamData' => StreamData.fromJson(json),
    'StreamEnd' => StreamEnd.fromJson(json),
    'Credit' => Credit.fromJson(json),
    'Ping' => Ping.fromJson(json),
    'Pong' => Pong.fromJson(json),
    'RemoteHostCall' => RemoteHostCall.fromJson(json),
    'ResourceCall' => ResourceCall.fromJson(json),
    'PeerUpdated' => PeerUpdated.fromJson(json),
    'PeerStreamData' => PeerStreamData.fromJson(json),
    'PluginUpdated' => PluginUpdated.fromJson(json),
    'PluginViewChanged' => PluginViewChanged.fromJson(json),
    'PluginPanelData' => PluginPanelData.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class Hello implements Message {
  const Hello({this.mcp, required this.versions, this.features});

  factory Hello.fromJson(Object? json) {
    final o = JsonObject(json, 'Hello');
    return Hello(
      mcp: o.optional('mcp', McpContext.fromJson),
      versions: o.required('versions', VersionRange.fromJson),
      features: o.optional('features', PeerFeatures.fromJson),
    );
  }

  final McpContext? mcp;
  final VersionRange versions;
  final PeerFeatures? features;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Hello',
    if (mcp case final v?) 'mcp': v.toJson(),
    'versions': versions.toJson(),
    if (features case final v?) 'features': v.toJson(),
  };
}

final class McpContext {
  const McpContext({required this.sessionId, this.runId});

  factory McpContext.fromJson(Object? json) {
    final o = JsonObject(json);
    return McpContext(
      sessionId: o.required('sessionId', asString),
      runId: o.optional('runId', asString),
    );
  }

  final String sessionId;
  final String? runId;

  Map<String, Object?> toJson() => {
    'sessionId': sessionId,
    'runId': ?runId,
  };
}

final class VersionRange {
  const VersionRange({required this.min, required this.max});

  factory VersionRange.fromJson(Object? json) {
    final o = JsonObject(json);
    return VersionRange(
      min: o.required('min', asInt),
      max: o.required('max', asInt),
    );
  }

  final int min;
  final int max;

  Map<String, Object?> toJson() => {
    'min': min,
    'max': max,
  };
}

final class PeerFeatures {
  const PeerFeatures({this.peerBinding, this.remoteDelegation, this.delegationSync, this.remoteAttention, this.agentApproval, this.superAgentSettings, this.sessionCollaboration, this.plugins, this.remoteRun, this.attachments, this.sessionImages, this.artifactFiles, this.artifacts, this.workbench, this.resourceAccess, this.sessionManagement, this.lanControl, this.projectDirectories, this.projectSetup, this.assistSettings, this.inputSuggestions, this.builtinPlugins, this.resultSubmission, this.inputCommands, this.fileSearch, this.messageSearch, this.projectRemoval, this.daemonControl, this.logManagement, this.logExport, this.displaySettings, this.pluginPanels, this.usageHistory, this.contextRefresh, this.remoteProjects, this.instructionSettings, this.questionCards, this.steerReferences, this.topics, this.remoteMessages, this.questionBatches, this.questionSkipping, this.sessionImport, this.backgroundTasks, this.sessionActivity, this.sessionOverview, this.snapshotPaging, this.heartbeat, this.relayControl, this.relayService, this.relayEnrollment, this.hostRoutes, this.directChannel, this.directAssist, this.remoteUpdate, this.peerRelay, this.sessionOrganization, this.readSync, this.delegationGroups, this.projectAvatars, this.partners, this.favoriteModels, this.projectPlugins, this.proxySettings, this.sessionWorktree, this.sessionDeletion});

  factory PeerFeatures.fromJson(Object? json) {
    final o = JsonObject(json);
    return PeerFeatures(
      peerBinding: o.optional('peerBinding', asBool),
      remoteDelegation: o.optional('remoteDelegation', asBool),
      delegationSync: o.optional('delegationSync', asBool),
      remoteAttention: o.optional('remoteAttention', asBool),
      agentApproval: o.optional('agentApproval', asBool),
      superAgentSettings: o.optional('superAgentSettings', asBool),
      sessionCollaboration: o.optional('sessionCollaboration', asBool),
      plugins: o.optional('plugins', asBool),
      remoteRun: o.optional('remoteRun', asBool),
      attachments: o.optional('attachments', asBool),
      sessionImages: o.optional('sessionImages', asBool),
      artifactFiles: o.optional('artifactFiles', asBool),
      artifacts: o.optional('artifacts', asBool),
      workbench: o.optional('workbench', asBool),
      resourceAccess: o.optional('resourceAccess', asBool),
      sessionManagement: o.optional('sessionManagement', asBool),
      lanControl: o.optional('lanControl', asBool),
      projectDirectories: o.optional('projectDirectories', asBool),
      projectSetup: o.optional('projectSetup', asBool),
      assistSettings: o.optional('assistSettings', asBool),
      inputSuggestions: o.optional('inputSuggestions', asBool),
      builtinPlugins: o.optional('builtinPlugins', asBool),
      resultSubmission: o.optional('resultSubmission', asBool),
      inputCommands: o.optional('inputCommands', asBool),
      fileSearch: o.optional('fileSearch', asBool),
      messageSearch: o.optional('messageSearch', asBool),
      projectRemoval: o.optional('projectRemoval', asBool),
      daemonControl: o.optional('daemonControl', asBool),
      logManagement: o.optional('logManagement', asBool),
      logExport: o.optional('logExport', asBool),
      displaySettings: o.optional('displaySettings', asBool),
      pluginPanels: o.optional('pluginPanels', asBool),
      usageHistory: o.optional('usageHistory', asBool),
      contextRefresh: o.optional('contextRefresh', asBool),
      remoteProjects: o.optional('remoteProjects', asBool),
      instructionSettings: o.optional('instructionSettings', asBool),
      questionCards: o.optional('questionCards', asBool),
      steerReferences: o.optional('steerReferences', asBool),
      topics: o.optional('topics', asBool),
      remoteMessages: o.optional('remoteMessages', asBool),
      questionBatches: o.optional('questionBatches', asBool),
      questionSkipping: o.optional('questionSkipping', asBool),
      sessionImport: o.optional('sessionImport', asBool),
      backgroundTasks: o.optional('backgroundTasks', asBool),
      sessionActivity: o.optional('sessionActivity', asBool),
      sessionOverview: o.optional('sessionOverview', asBool),
      snapshotPaging: o.optional('snapshotPaging', asBool),
      heartbeat: o.optional('heartbeat', asBool),
      relayControl: o.optional('relayControl', asBool),
      relayService: o.optional('relayService', asBool),
      relayEnrollment: o.optional('relayEnrollment', asBool),
      hostRoutes: o.optional('hostRoutes', asBool),
      directChannel: o.optional('directChannel', asBool),
      directAssist: o.optional('directAssist', asBool),
      remoteUpdate: o.optional('remoteUpdate', asBool),
      peerRelay: o.optional('peerRelay', asBool),
      sessionOrganization: o.optional('sessionOrganization', asBool),
      readSync: o.optional('readSync', asBool),
      delegationGroups: o.optional('delegationGroups', asBool),
      projectAvatars: o.optional('projectAvatars', asBool),
      partners: o.optional('partners', asBool),
      favoriteModels: o.optional('favoriteModels', asBool),
      projectPlugins: o.optional('projectPlugins', asBool),
      proxySettings: o.optional('proxySettings', asBool),
      sessionWorktree: o.optional('sessionWorktree', asBool),
      sessionDeletion: o.optional('sessionDeletion', asBool),
    );
  }

  final bool? peerBinding;
  final bool? remoteDelegation;
  final bool? delegationSync;
  final bool? remoteAttention;
  final bool? agentApproval;
  final bool? superAgentSettings;
  final bool? sessionCollaboration;
  final bool? plugins;
  final bool? remoteRun;
  final bool? attachments;
  final bool? sessionImages;
  final bool? artifactFiles;
  final bool? artifacts;
  final bool? workbench;
  final bool? resourceAccess;
  final bool? sessionManagement;
  final bool? lanControl;
  final bool? projectDirectories;
  final bool? projectSetup;
  final bool? assistSettings;
  final bool? inputSuggestions;
  final bool? builtinPlugins;
  final bool? resultSubmission;
  final bool? inputCommands;
  final bool? fileSearch;
  final bool? messageSearch;
  final bool? projectRemoval;
  final bool? daemonControl;
  final bool? logManagement;
  final bool? logExport;
  final bool? displaySettings;
  final bool? pluginPanels;
  final bool? usageHistory;
  final bool? contextRefresh;
  final bool? remoteProjects;
  final bool? instructionSettings;
  final bool? questionCards;
  final bool? steerReferences;
  final bool? topics;
  final bool? remoteMessages;
  final bool? questionBatches;
  final bool? questionSkipping;
  final bool? sessionImport;
  final bool? backgroundTasks;
  final bool? sessionActivity;
  final bool? sessionOverview;
  final bool? snapshotPaging;
  final bool? heartbeat;
  final bool? relayControl;
  final bool? relayService;
  final bool? relayEnrollment;
  final bool? hostRoutes;
  final bool? directChannel;
  final bool? directAssist;
  final bool? remoteUpdate;
  final bool? peerRelay;
  final bool? sessionOrganization;
  final bool? readSync;
  final bool? delegationGroups;
  final bool? projectAvatars;
  final bool? partners;
  final bool? favoriteModels;
  final bool? projectPlugins;
  final bool? proxySettings;
  final bool? sessionWorktree;
  final bool? sessionDeletion;

  Map<String, Object?> toJson() => {
    'peerBinding': ?peerBinding,
    'remoteDelegation': ?remoteDelegation,
    'delegationSync': ?delegationSync,
    'remoteAttention': ?remoteAttention,
    'agentApproval': ?agentApproval,
    'superAgentSettings': ?superAgentSettings,
    'sessionCollaboration': ?sessionCollaboration,
    'plugins': ?plugins,
    'remoteRun': ?remoteRun,
    'attachments': ?attachments,
    'sessionImages': ?sessionImages,
    'artifactFiles': ?artifactFiles,
    'artifacts': ?artifacts,
    'workbench': ?workbench,
    'resourceAccess': ?resourceAccess,
    'sessionManagement': ?sessionManagement,
    'lanControl': ?lanControl,
    'projectDirectories': ?projectDirectories,
    'projectSetup': ?projectSetup,
    'assistSettings': ?assistSettings,
    'inputSuggestions': ?inputSuggestions,
    'builtinPlugins': ?builtinPlugins,
    'resultSubmission': ?resultSubmission,
    'inputCommands': ?inputCommands,
    'fileSearch': ?fileSearch,
    'messageSearch': ?messageSearch,
    'projectRemoval': ?projectRemoval,
    'daemonControl': ?daemonControl,
    'logManagement': ?logManagement,
    'logExport': ?logExport,
    'displaySettings': ?displaySettings,
    'pluginPanels': ?pluginPanels,
    'usageHistory': ?usageHistory,
    'contextRefresh': ?contextRefresh,
    'remoteProjects': ?remoteProjects,
    'instructionSettings': ?instructionSettings,
    'questionCards': ?questionCards,
    'steerReferences': ?steerReferences,
    'topics': ?topics,
    'remoteMessages': ?remoteMessages,
    'questionBatches': ?questionBatches,
    'questionSkipping': ?questionSkipping,
    'sessionImport': ?sessionImport,
    'backgroundTasks': ?backgroundTasks,
    'sessionActivity': ?sessionActivity,
    'sessionOverview': ?sessionOverview,
    'snapshotPaging': ?snapshotPaging,
    'heartbeat': ?heartbeat,
    'relayControl': ?relayControl,
    'relayService': ?relayService,
    'relayEnrollment': ?relayEnrollment,
    'hostRoutes': ?hostRoutes,
    'directChannel': ?directChannel,
    'directAssist': ?directAssist,
    'remoteUpdate': ?remoteUpdate,
    'peerRelay': ?peerRelay,
    'sessionOrganization': ?sessionOrganization,
    'readSync': ?readSync,
    'delegationGroups': ?delegationGroups,
    'projectAvatars': ?projectAvatars,
    'partners': ?partners,
    'favoriteModels': ?favoriteModels,
    'projectPlugins': ?projectPlugins,
    'proxySettings': ?proxySettings,
    'sessionWorktree': ?sessionWorktree,
    'sessionDeletion': ?sessionDeletion,
  };
}

final class Welcome implements Message {
  const Welcome({this.relayTier, required this.versions, required this.version, this.device, this.daemon, this.features});

  factory Welcome.fromJson(Object? json) {
    final o = JsonObject(json, 'Welcome');
    return Welcome(
      relayTier: o.optional('relayTier', RelayTier.fromJson),
      versions: o.required('versions', VersionRange.fromJson),
      version: o.required('version', asInt),
      device: o.optional('device', Device.fromJson),
      daemon: o.optional('daemon', DaemonInfo.fromJson),
      features: o.optional('features', PeerFeatures.fromJson),
    );
  }

  final RelayTier? relayTier;
  final VersionRange versions;
  final int version;
  final Device? device;
  final DaemonInfo? daemon;
  final PeerFeatures? features;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Welcome',
    if (relayTier case final v?) 'relayTier': v.value,
    'versions': versions.toJson(),
    'version': version,
    if (device case final v?) 'device': v.toJson(),
    if (daemon case final v?) 'daemon': v.toJson(),
    if (features case final v?) 'features': v.toJson(),
  };
}

enum RelayTier {
  ordinary('ordinary'),
  full('full');

  const RelayTier(this.value);
  factory RelayTier.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class Device implements CommandResult, Entity {
  const Device({required this.id, required this.name, this.icon});

  factory Device.fromJson(Object? json) {
    final o = JsonObject(json, 'Device');
    return Device(
      id: o.required('id', asString),
      name: o.required('name', asString),
      icon: o.optional('icon', DisplayIcon.fromJson),
    );
  }

  @override
  final String id;
  final String name;
  final DisplayIcon? icon;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Device',
    'id': id,
    'name': name,
    if (icon case final v?) 'icon': v.toJson(),
  };
}

sealed class DisplayIcon {
  factory DisplayIcon.fromJson(Object? json) => switch (tagOf(json)) {
    'emoji' => EmojiIcon.fromJson(json),
    'builtin' => BuiltinIcon.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class EmojiIcon implements DisplayIcon {
  const EmojiIcon({required this.emoji});

  factory EmojiIcon.fromJson(Object? json) {
    final o = JsonObject(json, 'emoji');
    return EmojiIcon(
      emoji: o.required('emoji', asString),
    );
  }

  final String emoji;

  @override
  Map<String, Object?> toJson() => {
    'type': 'emoji',
    'emoji': emoji,
  };
}

final class BuiltinIcon implements DisplayIcon, AvatarUpdate, Avatar {
  const BuiltinIcon({required this.name, this.color});

  factory BuiltinIcon.fromJson(Object? json) {
    final o = JsonObject(json, 'builtin');
    return BuiltinIcon(
      name: o.required('name', asString),
      color: o.optional('color', asString),
    );
  }

  final String name;
  final String? color;

  @override
  Map<String, Object?> toJson() => {
    'type': 'builtin',
    'name': name,
    'color': ?color,
  };
}

final class DaemonInfo {
  const DaemonInfo({required this.version, this.install});

  factory DaemonInfo.fromJson(Object? json) {
    final o = JsonObject(json);
    return DaemonInfo(
      version: o.required('version', asString),
      install: o.optional('install', DaemonInfoInstall.fromJson),
    );
  }

  final String version;
  final DaemonInfoInstall? install;

  Map<String, Object?> toJson() => {
    'version': version,
    if (install case final v?) 'install': v.value,
  };
}

enum DaemonInfoInstall {
  app('app'),
  standalone('standalone');

  const DaemonInfoInstall(this.value);
  factory DaemonInfoInstall.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class Reject implements Message {
  const Reject({required this.versions, required this.reason});

  factory Reject.fromJson(Object? json) {
    final o = JsonObject(json, 'Reject');
    return Reject(
      versions: o.required('versions', VersionRange.fromJson),
      reason: o.required('reason', asString),
    );
  }

  final VersionRange versions;
  final String reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Reject',
    'versions': versions.toJson(),
    'reason': reason,
  };
}

final class Request implements Message {
  const Request({required this.requestId, required this.command});

  factory Request.fromJson(Object? json) {
    final o = JsonObject(json, 'Request');
    return Request(
      requestId: o.required('requestId', asString),
      command: o.required('command', Command.fromJson),
    );
  }

  final String requestId;
  final Command command;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Request',
    'requestId': requestId,
    'command': command.toJson(),
  };
}

sealed class Command {
  factory Command.fromJson(Object? json) => switch (tagOf(json)) {
    'GetDaemonStatus' => GetDaemonStatus.fromJson(json),
    'StopDaemon' => StopDaemon.fromJson(json),
    'GetLogStatus' => GetLogStatus.fromJson(json),
    'SetTestLogging' => SetTestLogging.fromJson(json),
    'ClearLogs' => ClearLogs.fromJson(json),
    'ReadLogs' => ReadLogs.fromJson(json),
    'UpdateDevice' => UpdateDevice.fromJson(json),
    'GetLanStatus' => GetLanStatus.fromJson(json),
    'SetLanEnabled' => SetLanEnabled.fromJson(json),
    'GetDirectAssist' => GetDirectAssist.fromJson(json),
    'SetDirectAssist' => SetDirectAssist.fromJson(json),
    'GetRelayStatus' => GetRelayStatus.fromJson(json),
    'SetRelay' => SetRelay.fromJson(json),
    'ExportRelayKey' => ExportRelayKey.fromJson(json),
    'OpenDirectChannel' => OpenDirectChannel.fromJson(json),
    'GetUpdateStatus' => GetUpdateStatus.fromJson(json),
    'StartUpdate' => StartUpdate.fromJson(json),
    'CreatePairingOffer' => CreatePairingOffer.fromJson(json),
    'ListTrustedClients' => ListTrustedClients.fromJson(json),
    'RevokeTrustedClient' => RevokeTrustedClient.fromJson(json),
    'ListProjects' => ListProjects.fromJson(json),
    'ListDirectory' => ListDirectory.fromJson(json),
    'CreateDirectory' => CreateDirectory.fromJson(json),
    'PreviewProject' => PreviewProject.fromJson(json),
    'AddProject' => AddProject.fromJson(json),
    'UpdateProject' => UpdateProject.fromJson(json),
    'RemoveProject' => RemoveProject.fromJson(json),
    'UpdateGroup' => UpdateGroup.fromJson(json),
    'SearchFiles' => SearchFiles.fromJson(json),
    'SearchMessages' => SearchMessages.fromJson(json),
    'ListRuntimes' => ListRuntimes.fromJson(json),
    'RefreshRuntime' => RefreshRuntime.fromJson(json),
    'SetFavoriteModels' => SetFavoriteModels.fromJson(json),
    'RefreshQuota' => RefreshQuota.fromJson(json),
    'CheckRuntimeUpdate' => CheckRuntimeUpdate.fromJson(json),
    'UpdateRuntime' => UpdateRuntime.fromJson(json),
    'ListWorktreeBranches' => ListWorktreeBranches.fromJson(json),
    'CreateSession' => CreateSession.fromJson(json),
    'ForkSession' => ForkSession.fromJson(json),
    'OpenTopic' => OpenTopic.fromJson(json),
    'ProposeTopics' => ProposeTopics.fromJson(json),
    'SubmitTopic' => SubmitTopic.fromJson(json),
    'AskQuestions' => AskQuestions.fromJson(json),
    'SetUnattended' => SetUnattended.fromJson(json),
    'ListSessions' => ListSessions.fromJson(json),
    'ListImportableSessions' => ListImportableSessions.fromJson(json),
    'ImportSession' => ImportSession.fromJson(json),
    'UpdateSession' => UpdateSession.fromJson(json),
    'DeleteSession' => DeleteSession.fromJson(json),
    'SendTurn' => SendTurn.fromJson(json),
    'ReadReference' => ReadReference.fromJson(json),
    'SendSessionMessage' => SendSessionMessage.fromJson(json),
    'SteerTurn' => SteerTurn.fromJson(json),
    'UploadAttachment' => UploadAttachment.fromJson(json),
    'ReadAttachment' => ReadAttachment.fromJson(json),
    'ReadSessionImage' => ReadSessionImage.fromJson(json),
    'ReadArtifactFile' => ReadArtifactFile.fromJson(json),
    'ListArtifacts' => ListArtifacts.fromJson(json),
    'GetArtifact' => GetArtifact.fromJson(json),
    'DeleteArtifact' => DeleteArtifact.fromJson(json),
    'GrantResource' => GrantResource.fromJson(json),
    'UseResource' => UseResource.fromJson(json),
    'ResourceReply' => ResourceReply.fromJson(json),
    'ListTodos' => ListTodos.fromJson(json),
    'GetTodo' => GetTodo.fromJson(json),
    'ImportTodo' => ImportTodo.fromJson(json),
    'CreateTodo' => CreateTodo.fromJson(json),
    'UpdateTodo' => UpdateTodo.fromJson(json),
    'DeleteTodo' => DeleteTodo.fromJson(json),
    'ListNotes' => ListNotes.fromJson(json),
    'GetNote' => GetNote.fromJson(json),
    'FetchNote' => FetchNote.fromJson(json),
    'SaveNote' => SaveNote.fromJson(json),
    'UpdateNote' => UpdateNote.fromJson(json),
    'DeleteNote' => DeleteNote.fromJson(json),
    'StopBackgroundTask' => StopBackgroundTask.fromJson(json),
    'CancelTurn' => CancelTurn.fromJson(json),
    'CancelSession' => CancelSession.fromJson(json),
    'DecideApproval' => DecideApproval.fromJson(json),
    'DecideAgentApproval' => DecideAgentApproval.fromJson(json),
    'SubmitResult' => SubmitResult.fromJson(json),
    'AnswerQuestion' => AnswerQuestion.fromJson(json),
    'SkipQuestion' => SkipQuestion.fromJson(json),
    'Handoff' => Handoff.fromJson(json),
    'PreviewHandoff' => PreviewHandoff.fromJson(json),
    'ReadDelegation' => ReadDelegation.fromJson(json),
    'ReadHistory' => ReadHistory.fromJson(json),
    'Subscribe' => Subscribe.fromJson(json),
    'Unsubscribe' => Unsubscribe.fromJson(json),
    'GetSnapshot' => GetSnapshot.fromJson(json),
    'Delegate' => Delegate.fromJson(json),
    'DecideDelegation' => DecideDelegation.fromJson(json),
    'CancelDelegation' => CancelDelegation.fromJson(json),
    'GetDelegationTree' => GetDelegationTree.fromJson(json),
    'SetDelegationTools' => SetDelegationTools.fromJson(json),
    'GetGlobalDelegationTools' => GetGlobalDelegationTools.fromJson(json),
    'SetGlobalDelegationTools' => SetGlobalDelegationTools.fromJson(json),
    'GetAgentApproval' => GetAgentApproval.fromJson(json),
    'SetAgentApproval' => SetAgentApproval.fromJson(json),
    'SetSuperAgentSettings' => SetSuperAgentSettings.fromJson(json),
    'ReadAvatar' => ReadAvatar.fromJson(json),
    'ReadProjectAvatar' => ReadProjectAvatar.fromJson(json),
    'GetAssistSettings' => GetAssistSettings.fromJson(json),
    'SetAssistSettings' => SetAssistSettings.fromJson(json),
    'ListUsageRequests' => ListUsageRequests.fromJson(json),
    'SummarizeUsage' => SummarizeUsage.fromJson(json),
    'RefreshContext' => RefreshContext.fromJson(json),
    'GetContextStatus' => GetContextStatus.fromJson(json),
    'GetContextSettings' => GetContextSettings.fromJson(json),
    'SetContextSettings' => SetContextSettings.fromJson(json),
    'GetInstructionSettings' => GetInstructionSettings.fromJson(json),
    'SetInstructionSettings' => SetInstructionSettings.fromJson(json),
    'GetProxySettings' => GetProxySettings.fromJson(json),
    'SetProxySettings' => SetProxySettings.fromJson(json),
    'ListPartners' => ListPartners.fromJson(json),
    'SavePartner' => SavePartner.fromJson(json),
    'RemovePartner' => RemovePartner.fromJson(json),
    'SuggestInput' => SuggestInput.fromJson(json),
    'ListCommands' => ListCommands.fromJson(json),
    'GetSessionInjections' => GetSessionInjections.fromJson(json),
    'GetPeerIdentity' => GetPeerIdentity.fromJson(json),
    'PairPeer' => PairPeer.fromJson(json),
    'RegisterPeerTarget' => RegisterPeerTarget.fromJson(json),
    'ListPeers' => ListPeers.fromJson(json),
    'SetPeerEnabled' => SetPeerEnabled.fromJson(json),
    'GetPeerGrant' => GetPeerGrant.fromJson(json),
    'SetPeerGrant' => SetPeerGrant.fromJson(json),
    'ForgetPeer' => ForgetPeer.fromJson(json),
    'ListDelegationTargets' => ListDelegationTargets.fromJson(json),
    'ListRemoteProjects' => ListRemoteProjects.fromJson(json),
    'ListPeerProjects' => ListPeerProjects.fromJson(json),
    'ListPeerSessions' => ListPeerSessions.fromJson(json),
    'ReadPeerSession' => ReadPeerSession.fromJson(json),
    'ListPeerGroups' => ListPeerGroups.fromJson(json),
    'BindDelegationPeer' => BindDelegationPeer.fromJson(json),
    'ResolveDelegationTarget' => ResolveDelegationTarget.fromJson(json),
    'AcceptRemoteDelegation' => AcceptRemoteDelegation.fromJson(json),
    'WatchRemoteDelegation' => WatchRemoteDelegation.fromJson(json),
    'GetRemoteDelegation' => GetRemoteDelegation.fromJson(json),
    'AckRemoteReceipt' => AckRemoteReceipt.fromJson(json),
    'DecideRemoteApproval' => DecideRemoteApproval.fromJson(json),
    'CancelRemoteDelegation' => CancelRemoteDelegation.fromJson(json),
    'SendRemoteMessage' => SendRemoteMessage.fromJson(json),
    'GetRemoteDelegationTree' => GetRemoteDelegationTree.fromJson(json),
    'GetRemoteExecution' => GetRemoteExecution.fromJson(json),
    'SetRemoteExecution' => SetRemoteExecution.fromJson(json),
    'RemoteHostReply' => RemoteHostReply.fromJson(json),
    'ListRemoteRuntimes' => ListRemoteRuntimes.fromJson(json),
    'ListRemoteCommands' => ListRemoteCommands.fromJson(json),
    'OpenRemoteRun' => OpenRemoteRun.fromJson(json),
    'WatchRemoteRun' => WatchRemoteRun.fromJson(json),
    'RemoteRunInput' => RemoteRunInput.fromJson(json),
    'ResolveRemoteCallback' => ResolveRemoteCallback.fromJson(json),
    'InspectPlugin' => InspectPlugin.fromJson(json),
    'InstallPlugin' => InstallPlugin.fromJson(json),
    'SetPluginEnabled' => SetPluginEnabled.fromJson(json),
    'RemovePlugin' => RemovePlugin.fromJson(json),
    'ListPlugins' => ListPlugins.fromJson(json),
    'GetPluginView' => GetPluginView.fromJson(json),
    'GetPluginAsset' => GetPluginAsset.fromJson(json),
    'OpenPluginPanel' => OpenPluginPanel.fromJson(json),
    'PluginPanelMessage' => PluginPanelMessage.fromJson(json),
    'ClosePluginPanel' => ClosePluginPanel.fromJson(json),
    'InvokePluginAction' => InvokePluginAction.fromJson(json),
    'SetSessionPlugins' => SetSessionPlugins.fromJson(json),
    'CallPluginTool' => CallPluginTool.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class GetDaemonStatus implements Command {
  const GetDaemonStatus();

  factory GetDaemonStatus.fromJson(Object? json) {
    JsonObject(json, 'GetDaemonStatus');
    return const GetDaemonStatus();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetDaemonStatus',
  };
}

final class StopDaemon implements Command {
  const StopDaemon({this.forcePid});

  factory StopDaemon.fromJson(Object? json) {
    final o = JsonObject(json, 'StopDaemon');
    return StopDaemon(
      forcePid: o.optional('forcePid', asInt),
    );
  }

  final int? forcePid;

  @override
  Map<String, Object?> toJson() => {
    'type': 'StopDaemon',
    'forcePid': ?forcePid,
  };
}

final class GetLogStatus implements Command {
  const GetLogStatus();

  factory GetLogStatus.fromJson(Object? json) {
    JsonObject(json, 'GetLogStatus');
    return const GetLogStatus();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetLogStatus',
  };
}

final class SetTestLogging implements Command {
  const SetTestLogging({required this.enabled});

  factory SetTestLogging.fromJson(Object? json) {
    final o = JsonObject(json, 'SetTestLogging');
    return SetTestLogging(
      enabled: o.required('enabled', asBool),
    );
  }

  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetTestLogging',
    'enabled': enabled,
  };
}

final class ClearLogs implements Command {
  const ClearLogs();

  factory ClearLogs.fromJson(Object? json) {
    JsonObject(json, 'ClearLogs');
    return const ClearLogs();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ClearLogs',
  };
}

/// 读取最近 24 小时的日常日志和测试日志。
final class ReadLogs implements Command {
  const ReadLogs();

  factory ReadLogs.fromJson(Object? json) {
    JsonObject(json, 'ReadLogs');
    return const ReadLogs();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadLogs',
  };
}

final class UpdateDevice implements Command {
  const UpdateDevice({this.name, this.icon});

  factory UpdateDevice.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateDevice');
    return UpdateDevice(
      name: o.optional('name', nullable(asString)),
      icon: o.optional('icon', nullable(DisplayIcon.fromJson)),
    );
  }

  final Nullable<String>? name;
  final Nullable<DisplayIcon>? icon;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateDevice',
    if (name case final v?) 'name': v.value,
    if (icon case final v?) 'icon': switch (v.value) { final v? => v.toJson(), _ => null },
  };
}

final class GetLanStatus implements Command {
  const GetLanStatus();

  factory GetLanStatus.fromJson(Object? json) {
    JsonObject(json, 'GetLanStatus');
    return const GetLanStatus();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetLanStatus',
  };
}

final class SetLanEnabled implements Command {
  const SetLanEnabled({required this.enabled, this.port});

  factory SetLanEnabled.fromJson(Object? json) {
    final o = JsonObject(json, 'SetLanEnabled');
    return SetLanEnabled(
      enabled: o.required('enabled', asBool),
      port: o.optional('port', asInt),
    );
  }

  final bool enabled;
  final int? port;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetLanEnabled',
    'enabled': enabled,
    'port': ?port,
  };
}

final class GetDirectAssist implements Command {
  const GetDirectAssist();

  factory GetDirectAssist.fromJson(Object? json) {
    JsonObject(json, 'GetDirectAssist');
    return const GetDirectAssist();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetDirectAssist',
  };
}

final class SetDirectAssist implements Command {
  const SetDirectAssist({required this.enabled});

  factory SetDirectAssist.fromJson(Object? json) {
    final o = JsonObject(json, 'SetDirectAssist');
    return SetDirectAssist(
      enabled: o.required('enabled', asBool),
    );
  }

  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetDirectAssist',
    'enabled': enabled,
  };
}

final class GetRelayStatus implements Command {
  const GetRelayStatus();

  factory GetRelayStatus.fromJson(Object? json) {
    JsonObject(json, 'GetRelayStatus');
    return const GetRelayStatus();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetRelayStatus',
  };
}

/// full=false 仅基础，full=true 使用密钥。协商 relayEnrollment 后可选自动领取或提交一次性领取码。未指定时沿用原设置。
final class SetRelay implements Command {
  const SetRelay({this.full, this.autoIssue, this.claimCode, required this.enabled, this.url, this.accessToken});

  factory SetRelay.fromJson(Object? json) {
    final o = JsonObject(json, 'SetRelay');
    return SetRelay(
      full: o.optional('full', asBool),
      autoIssue: o.optional('autoIssue', asBool),
      claimCode: o.optional('claimCode', asString),
      enabled: o.required('enabled', asBool),
      url: o.optional('url', asString),
      accessToken: o.optional('accessToken', asString),
    );
  }

  final bool? full;
  final bool? autoIssue;
  final String? claimCode;
  final bool enabled;
  final String? url;
  final String? accessToken;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetRelay',
    'full': ?full,
    'autoIssue': ?autoIssue,
    'claimCode': ?claimCode,
    'enabled': enabled,
    'url': ?url,
    'accessToken': ?accessToken,
  };
}

/// 仅允许用户在本机显式备份当前中继的使用密钥。
final class ExportRelayKey implements Command {
  const ExportRelayKey();

  factory ExportRelayKey.fromJson(Object? json) {
    JsonObject(json, 'ExportRelayKey');
    return const ExportRelayKey();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ExportRelayKey',
  };
}

/// offer 是候选地址已收集齐的完整 SDP。
final class OpenDirectChannel implements Command {
  const OpenDirectChannel({required this.offer});

  factory OpenDirectChannel.fromJson(Object? json) {
    final o = JsonObject(json, 'OpenDirectChannel');
    return OpenDirectChannel(
      offer: o.required('offer', asString),
    );
  }

  final String offer;

  @override
  Map<String, Object?> toJson() => {
    'type': 'OpenDirectChannel',
    'offer': offer,
  };
}

/// 带 updateId 时 update 只返回这一次的记录，省略时返回最近一次。
final class GetUpdateStatus implements Command {
  const GetUpdateStatus({this.updateId});

  factory GetUpdateStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'GetUpdateStatus');
    return GetUpdateStatus(
      updateId: o.optional('updateId', asString),
    );
  }

  final String? updateId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetUpdateStatus',
    'updateId': ?updateId,
  };
}

/// updateId 由请求方生成，重发同一 ID 不重复执行。interruptTasks 省略等同 false。
final class StartUpdate implements Command {
  const StartUpdate({required this.updateId, required this.component, required this.targetVersion, this.interruptTasks});

  factory StartUpdate.fromJson(Object? json) {
    final o = JsonObject(json, 'StartUpdate');
    return StartUpdate(
      updateId: o.required('updateId', asString),
      component: o.required('component', UpdateComponent.fromJson),
      targetVersion: o.required('targetVersion', asString),
      interruptTasks: o.optional('interruptTasks', asBool),
    );
  }

  final String updateId;
  final UpdateComponent component;
  final String targetVersion;
  final bool? interruptTasks;

  @override
  Map<String, Object?> toJson() => {
    'type': 'StartUpdate',
    'updateId': updateId,
    'component': component.value,
    'targetVersion': targetVersion,
    'interruptTasks': ?interruptTasks,
  };
}

enum UpdateComponent {
  daemon('daemon'),
  app('app');

  const UpdateComponent(this.value);
  factory UpdateComponent.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class CreatePairingOffer implements Command {
  const CreatePairingOffer({this.crossNetwork});

  factory CreatePairingOffer.fromJson(Object? json) {
    final o = JsonObject(json, 'CreatePairingOffer');
    return CreatePairingOffer(
      crossNetwork: o.optional('crossNetwork', asBool),
    );
  }

  final bool? crossNetwork;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CreatePairingOffer',
    'crossNetwork': ?crossNetwork,
  };
}

final class ListTrustedClients implements Command {
  const ListTrustedClients();

  factory ListTrustedClients.fromJson(Object? json) {
    JsonObject(json, 'ListTrustedClients');
    return const ListTrustedClients();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListTrustedClients',
  };
}

final class RevokeTrustedClient implements Command {
  const RevokeTrustedClient({required this.clientId});

  factory RevokeTrustedClient.fromJson(Object? json) {
    final o = JsonObject(json, 'RevokeTrustedClient');
    return RevokeTrustedClient(
      clientId: o.required('clientId', asString),
    );
  }

  final String clientId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RevokeTrustedClient',
    'clientId': clientId,
  };
}

final class ListProjects implements Command {
  const ListProjects({this.subscribe});

  factory ListProjects.fromJson(Object? json) {
    final o = JsonObject(json, 'ListProjects');
    return ListProjects(
      subscribe: o.optional('subscribe', asBool),
    );
  }

  final bool? subscribe;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListProjects',
    'subscribe': ?subscribe,
  };
}

final class ListDirectory implements Command {
  const ListDirectory({this.path});

  factory ListDirectory.fromJson(Object? json) {
    final o = JsonObject(json, 'ListDirectory');
    return ListDirectory(
      path: o.optional('path', asString),
    );
  }

  final String? path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListDirectory',
    'path': ?path,
  };
}

final class CreateDirectory implements Command {
  const CreateDirectory({required this.parent, required this.name});

  factory CreateDirectory.fromJson(Object? json) {
    final o = JsonObject(json, 'CreateDirectory');
    return CreateDirectory(
      parent: o.required('parent', asString),
      name: o.required('name', asString),
    );
  }

  final String parent;
  final String name;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CreateDirectory',
    'parent': parent,
    'name': name,
  };
}

final class PreviewProject implements Command {
  const PreviewProject({required this.path});

  factory PreviewProject.fromJson(Object? json) {
    final o = JsonObject(json, 'PreviewProject');
    return PreviewProject(
      path: o.required('path', asString),
    );
  }

  final String path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PreviewProject',
    'path': path,
  };
}

final class AddProject implements Command {
  const AddProject({this.settings, required this.path});

  factory AddProject.fromJson(Object? json) {
    final o = JsonObject(json, 'AddProject');
    return AddProject(
      settings: o.optional('settings', ProjectSettings.fromJson),
      path: o.required('path', asString),
    );
  }

  final ProjectSettings? settings;
  final String path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AddProject',
    if (settings case final v?) 'settings': v.toJson(),
    'path': path,
  };
}

final class ProjectSettings {
  const ProjectSettings({this.name, this.icon, this.avatar, this.avatarSource, this.avatarShape, this.letterColor, this.imageBackground, this.pluginIds});

  factory ProjectSettings.fromJson(Object? json) {
    final o = JsonObject(json);
    return ProjectSettings(
      name: o.optional('name', nullable(asString)),
      icon: o.optional('icon', nullable(DisplayIcon.fromJson)),
      avatar: o.optional('avatar', nullable(ProjectAvatarUpdate.fromJson)),
      avatarSource: o.optional('avatarSource', asString),
      avatarShape: o.optional('avatarShape', ProjectAvatarShape.fromJson),
      letterColor: o.optional('letterColor', nullable(ProjectLetterColor.fromJson)),
      imageBackground: o.optional('imageBackground', nullable(ProjectImageBackground.fromJson)),
      pluginIds: o.optional('pluginIds', listOf(asString)),
    );
  }

  final Nullable<String>? name;
  final Nullable<DisplayIcon>? icon;
  final Nullable<ProjectAvatarUpdate>? avatar;
  final String? avatarSource;
  final ProjectAvatarShape? avatarShape;
  final Nullable<ProjectLetterColor>? letterColor;
  final Nullable<ProjectImageBackground>? imageBackground;
  final List<String>? pluginIds;

  Map<String, Object?> toJson() => {
    if (name case final v?) 'name': v.value,
    if (icon case final v?) 'icon': switch (v.value) { final v? => v.toJson(), _ => null },
    if (avatar case final v?) 'avatar': switch (v.value) { final v? => v.toJson(), _ => null },
    'avatarSource': ?avatarSource,
    if (avatarShape case final v?) 'avatarShape': v.value,
    if (letterColor case final v?) 'letterColor': switch (v.value) { final v? => v.value, _ => null },
    if (imageBackground case final v?) 'imageBackground': switch (v.value) { final v? => v.value, _ => null },
    'pluginIds': ?pluginIds,
  };
}

sealed class ProjectAvatarUpdate {
  factory ProjectAvatarUpdate.fromJson(Object? json) => switch (tagOf(json)) {
    'text' => TextAvatar.fromJson(json),
    'image' => AvatarUpload.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class TextAvatar implements ProjectAvatarUpdate, ProjectAvatar {
  const TextAvatar({required this.text});

  factory TextAvatar.fromJson(Object? json) {
    final o = JsonObject(json, 'text');
    return TextAvatar(
      text: o.required('text', asString),
    );
  }

  /// 最多两个字，按 grapheme 计，不能全为空白，由 daemon 检查。
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'text',
    'text': text,
  };
}

/// 客户端裁好压好的正方形 PNG、JPEG 或 WebP，最大 64 KB。不合格时 daemon 报 InvalidArguments。
final class AvatarUpload implements ProjectAvatarUpdate, AvatarUpdate {
  const AvatarUpload({required this.data});

  factory AvatarUpload.fromJson(Object? json) {
    final o = JsonObject(json, 'image');
    return AvatarUpload(
      data: o.required('data', asString),
    );
  }

  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'image',
    'data': data,
  };
}

/// 项目图标和文字的背景形状，默认圆形。图片不使用。
enum ProjectAvatarShape {
  circle('circle'),
  roundedSquare('roundedSquare'),
  octagon('octagon');

  const ProjectAvatarShape(this.value);
  factory ProjectAvatarShape.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 首字母和自定义文字共用的渐变。省略时按文件夹名分配。
enum ProjectLetterColor {
  blue('blue'),
  indigo('indigo'),
  pink('pink'),
  violet('violet'),
  teal('teal'),
  green('green'),
  olive('olive'),
  slate('slate');

  const ProjectLetterColor(this.value);
  factory ProjectLetterColor.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 手动上传图片的衬底。省略时保留透明。
enum ProjectImageBackground {
  light('light'),
  dark('dark');

  const ProjectImageBackground(this.value);
  factory ProjectImageBackground.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class UpdateProject implements Command {
  const UpdateProject({this.expectedAvatarId, this.avatarSource, this.avatarShape, this.letterColor, this.imageBackground, required this.projectId, this.name, this.icon, this.avatar, this.color, this.group, this.pluginIds});

  factory UpdateProject.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateProject');
    return UpdateProject(
      expectedAvatarId: o.optional('expectedAvatarId', asString),
      avatarSource: o.optional('avatarSource', asString),
      avatarShape: o.optional('avatarShape', ProjectAvatarShape.fromJson),
      letterColor: o.optional('letterColor', nullable(ProjectLetterColor.fromJson)),
      imageBackground: o.optional('imageBackground', nullable(ProjectImageBackground.fromJson)),
      projectId: o.required('projectId', asString),
      name: o.optional('name', nullable(asString)),
      icon: o.optional('icon', nullable(DisplayIcon.fromJson)),
      avatar: o.optional('avatar', nullable(ProjectAvatarUpdate.fromJson)),
      color: o.optional('color', nullable(asString)),
      group: o.optional('group', nullable(Group.fromJson)),
      pluginIds: o.optional('pluginIds', listOf(asString)),
    );
  }

  /// 对已上传图片重新裁剪或换衬底时，核对原图仍是这一张。
  final String? expectedAvatarId;
  final String? avatarSource;
  final ProjectAvatarShape? avatarShape;
  final Nullable<ProjectLetterColor>? letterColor;
  final Nullable<ProjectImageBackground>? imageBackground;
  final String projectId;
  final Nullable<String>? name;
  final Nullable<DisplayIcon>? icon;
  final Nullable<ProjectAvatarUpdate>? avatar;
  final Nullable<String>? color;
  final Nullable<Group>? group;
  /// 整体替换，空列表清除。
  final List<String>? pluginIds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateProject',
    'expectedAvatarId': ?expectedAvatarId,
    'avatarSource': ?avatarSource,
    if (avatarShape case final v?) 'avatarShape': v.value,
    if (letterColor case final v?) 'letterColor': switch (v.value) { final v? => v.value, _ => null },
    if (imageBackground case final v?) 'imageBackground': switch (v.value) { final v? => v.value, _ => null },
    'projectId': projectId,
    if (name case final v?) 'name': v.value,
    if (icon case final v?) 'icon': switch (v.value) { final v? => v.toJson(), _ => null },
    if (avatar case final v?) 'avatar': switch (v.value) { final v? => v.toJson(), _ => null },
    if (color case final v?) 'color': v.value,
    if (group case final v?) 'group': switch (v.value) { final v? => v.toJson(), _ => null },
    'pluginIds': ?pluginIds,
  };
}

final class Group {
  const Group({required this.id, required this.name});

  factory Group.fromJson(Object? json) {
    final o = JsonObject(json);
    return Group(
      id: o.required('id', asString),
      name: o.required('name', asString),
    );
  }

  /// 新建分组时生成，用 UUID。
  final String id;
  final String name;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
  };
}

final class RemoveProject implements Command {
  const RemoveProject({required this.projectId});

  factory RemoveProject.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoveProject');
    return RemoveProject(
      projectId: o.required('projectId', asString),
    );
  }

  final String projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoveProject',
    'projectId': projectId,
  };
}

/// 给这台电脑上的一个分组改名，name 为 null 时解散。
final class UpdateGroup implements Command {
  const UpdateGroup({required this.list, required this.groupId, required this.name});

  factory UpdateGroup.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateGroup');
    return UpdateGroup(
      list: o.required('list', UpdateGroupList.fromJson),
      groupId: o.required('groupId', asString),
      name: o.required('name', nullable(asString)),
    );
  }

  final UpdateGroupList list;
  final String groupId;
  final Nullable<String> name;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateGroup',
    'list': list.value,
    'groupId': groupId,
    'name': name.value,
  };
}

enum UpdateGroupList {
  projects('projects'),
  sessions('sessions');

  const UpdateGroupList(this.value);
  factory UpdateGroupList.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class SearchFiles implements Command {
  const SearchFiles({this.projectId, this.sessionId, required this.query, required this.limit});

  factory SearchFiles.fromJson(Object? json) {
    final o = JsonObject(json, 'SearchFiles');
    return SearchFiles(
      projectId: o.optional('projectId', asString),
      sessionId: o.optional('sessionId', asString),
      query: o.required('query', asString),
      limit: o.required('limit', asInt),
    );
  }

  final String? projectId;
  /// 查该任务的实际工作目录，优先于 projectId。
  final String? sessionId;
  final String query;
  final int limit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SearchFiles',
    'projectId': ?projectId,
    'sessionId': ?sessionId,
    'query': query,
    'limit': limit,
  };
}

final class SearchMessages implements Command {
  const SearchMessages({this.sessionId, required this.query, required this.limit});

  factory SearchMessages.fromJson(Object? json) {
    final o = JsonObject(json, 'SearchMessages');
    return SearchMessages(
      sessionId: o.optional('sessionId', asString),
      query: o.required('query', asString),
      limit: o.required('limit', asInt),
    );
  }

  /// 只查指定对话，不限制单对话条数。
  final String? sessionId;
  final String query;
  final int limit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SearchMessages',
    'sessionId': ?sessionId,
    'query': query,
    'limit': limit,
  };
}

final class ListRuntimes implements Command {
  const ListRuntimes({this.subscribe});

  factory ListRuntimes.fromJson(Object? json) {
    final o = JsonObject(json, 'ListRuntimes');
    return ListRuntimes(
      subscribe: o.optional('subscribe', asBool),
    );
  }

  final bool? subscribe;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListRuntimes',
    'subscribe': ?subscribe,
  };
}

final class RefreshRuntime implements Command {
  const RefreshRuntime({required this.runtimeId});

  factory RefreshRuntime.fromJson(Object? json) {
    final o = JsonObject(json, 'RefreshRuntime');
    return RefreshRuntime(
      runtimeId: o.required('runtimeId', asString),
    );
  }

  final String runtimeId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RefreshRuntime',
    'runtimeId': runtimeId,
  };
}

/// 整体替换一个 Runtime 的常用模型，空列表表示都不设。
final class SetFavoriteModels implements Command {
  const SetFavoriteModels({required this.runtimeId, required this.modelIds});

  factory SetFavoriteModels.fromJson(Object? json) {
    final o = JsonObject(json, 'SetFavoriteModels');
    return SetFavoriteModels(
      runtimeId: o.required('runtimeId', asString),
      modelIds: o.required('modelIds', listOf(asString)),
    );
  }

  final String runtimeId;
  final List<String> modelIds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetFavoriteModels',
    'runtimeId': runtimeId,
    'modelIds': modelIds,
  };
}

final class RefreshQuota implements Command {
  const RefreshQuota({required this.runtimeId});

  factory RefreshQuota.fromJson(Object? json) {
    final o = JsonObject(json, 'RefreshQuota');
    return RefreshQuota(
      runtimeId: o.required('runtimeId', asString),
    );
  }

  final String runtimeId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RefreshQuota',
    'runtimeId': runtimeId,
  };
}

final class CheckRuntimeUpdate implements Command {
  const CheckRuntimeUpdate({required this.runtimeId});

  factory CheckRuntimeUpdate.fromJson(Object? json) {
    final o = JsonObject(json, 'CheckRuntimeUpdate');
    return CheckRuntimeUpdate(
      runtimeId: o.required('runtimeId', asString),
    );
  }

  final String runtimeId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CheckRuntimeUpdate',
    'runtimeId': runtimeId,
  };
}

final class UpdateRuntime implements Command {
  const UpdateRuntime({required this.runtimeId});

  factory UpdateRuntime.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateRuntime');
    return UpdateRuntime(
      runtimeId: o.required('runtimeId', asString),
    );
  }

  final String runtimeId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateRuntime',
    'runtimeId': runtimeId,
  };
}

final class ListWorktreeBranches implements Command {
  const ListWorktreeBranches({required this.projectId});

  factory ListWorktreeBranches.fromJson(Object? json) {
    final o = JsonObject(json, 'ListWorktreeBranches');
    return ListWorktreeBranches(
      projectId: o.required('projectId', asString),
    );
  }

  final String projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListWorktreeBranches',
    'projectId': projectId,
  };
}

final class CreateSession implements Command {
  const CreateSession({this.projectId, this.worktree, required this.runtimeId, this.canDelegate, this.delegationTools, this.unattended, this.remote, this.plugins, this.title, this.config});

  factory CreateSession.fromJson(Object? json) {
    final o = JsonObject(json, 'CreateSession');
    return CreateSession(
      projectId: o.optional('projectId', asString),
      worktree: o.optional('worktree', SessionWorktreeOptions.fromJson),
      runtimeId: o.required('runtimeId', asString),
      canDelegate: o.optional('canDelegate', asBool),
      delegationTools: o.optional('delegationTools', asBool),
      unattended: o.optional('unattended', asBool),
      remote: o.optional('remote', RemoteTarget.fromJson),
      plugins: o.optional('plugins', listOf(SessionPlugin.fromJson)),
      title: o.optional('title', asString),
      config: o.optional('config', SessionConfig.fromJson),
    );
  }

  final String? projectId;
  final SessionWorktreeOptions? worktree;
  final String runtimeId;
  final bool? canDelegate;
  final bool? delegationTools;
  final bool? unattended;
  final RemoteTarget? remote;
  final List<SessionPlugin>? plugins;
  final String? title;
  final SessionConfig? config;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CreateSession',
    'projectId': ?projectId,
    if (worktree case final v?) 'worktree': v.toJson(),
    'runtimeId': runtimeId,
    'canDelegate': ?canDelegate,
    'delegationTools': ?delegationTools,
    'unattended': ?unattended,
    if (remote case final v?) 'remote': v.toJson(),
    if (plugins case final v?) 'plugins': [for (final e in v) e.toJson()],
    'title': ?title,
    if (config case final v?) 'config': v.toJson(),
  };
}

/// 新建独立工作树。省略 baseBranch 从当前提交开始，省略 branchName 不绑定分支。
final class SessionWorktreeOptions {
  const SessionWorktreeOptions({this.baseBranch, this.branchName});

  factory SessionWorktreeOptions.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionWorktreeOptions(
      baseBranch: o.optional('baseBranch', asString),
      branchName: o.optional('branchName', asString),
    );
  }

  final String? baseBranch;
  final String? branchName;

  Map<String, Object?> toJson() => {
    'baseBranch': ?baseBranch,
    'branchName': ?branchName,
  };
}

final class RemoteTarget {
  const RemoteTarget({required this.peerId});

  factory RemoteTarget.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteTarget(
      peerId: o.required('peerId', asString),
    );
  }

  final String peerId;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
  };
}

final class SessionPlugin {
  const SessionPlugin({required this.pluginId, this.projectIds, this.remoteProjects});

  factory SessionPlugin.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionPlugin(
      pluginId: o.required('pluginId', asString),
      projectIds: o.optional('projectIds', listOf(asString)),
      remoteProjects: o.optional('remoteProjects', listOf(ManagedRemoteProject.fromJson)),
    );
  }

  final String pluginId;
  final List<String>? projectIds;
  /// Super Agent 负责的其他电脑上的项目。daemon 返回时同时给出 projectIds。
  final List<ManagedRemoteProject>? remoteProjects;

  Map<String, Object?> toJson() => {
    'pluginId': pluginId,
    'projectIds': ?projectIds,
    if (remoteProjects case final v?) 'remoteProjects': [for (final e in v) e.toJson()],
  };
}

final class ManagedRemoteProject {
  const ManagedRemoteProject({required this.peerId, required this.projectId, this.name, this.computer});

  factory ManagedRemoteProject.fromJson(Object? json) {
    final o = JsonObject(json);
    return ManagedRemoteProject(
      peerId: o.required('peerId', asString),
      projectId: o.required('projectId', asString),
      name: o.optional('name', asString),
      computer: o.optional('computer', asString),
    );
  }

  final String peerId;
  final String projectId;
  /// 由 daemon 在选定时填写，对方离线时仍能显示。
  final String? name;
  /// 电脑名称，由 daemon 填写。
  final String? computer;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
    'projectId': projectId,
    'name': ?name,
    'computer': ?computer,
  };
}

final class SessionConfig {
  const SessionConfig({this.modelId, this.options, this.permissionMode, this.planMode});

  factory SessionConfig.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionConfig(
      modelId: o.optional('modelId', asString),
      options: o.optional('options', mapOf(asJson)),
      permissionMode: o.optional('permissionMode', PermissionMode.fromJson),
      planMode: o.optional('planMode', asBool),
    );
  }

  final String? modelId;
  final Map<String, Object?>? options;
  final PermissionMode? permissionMode;
  final bool? planMode;

  Map<String, Object?> toJson() => {
    'modelId': ?modelId,
    'options': ?options,
    if (permissionMode case final v?) 'permissionMode': v.value,
    'planMode': ?planMode,
  };
}

enum PermissionMode {
  approvalRequired('approval-required'),
  autoAcceptEdits('auto-accept-edits'),
  auto('auto'),
  fullAccess('full-access');

  const PermissionMode(this.value);
  factory PermissionMode.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ForkSession implements Command {
  const ForkSession({required this.sessionId, required this.at, this.title, this.replayBudgetTokens});

  factory ForkSession.fromJson(Object? json) {
    final o = JsonObject(json, 'ForkSession');
    return ForkSession(
      sessionId: o.required('sessionId', asString),
      at: o.required('at', ForkPoint.fromJson),
      title: o.optional('title', asString),
      replayBudgetTokens: o.optional('replayBudgetTokens', asInt),
    );
  }

  final String sessionId;
  final ForkPoint at;
  final String? title;
  final int? replayBudgetTokens;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ForkSession',
    'sessionId': sessionId,
    'at': at.toJson(),
    'title': ?title,
    'replayBudgetTokens': ?replayBudgetTokens,
  };
}

final class ForkPoint {
  const ForkPoint({required this.kind, required this.id});

  factory ForkPoint.fromJson(Object? json) {
    final o = JsonObject(json);
    return ForkPoint(
      kind: o.required('kind', ForkPointKind.fromJson),
      id: o.required('id', asString),
    );
  }

  final ForkPointKind kind;
  final String id;

  Map<String, Object?> toJson() => {
    'kind': kind.value,
    'id': id,
  };
}

enum ForkPointKind {
  turn('turn'),
  item('item');

  const ForkPointKind(this.value);
  factory ForkPointKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 仅限用户。at、continueFrom、proposal 最多给一项，都省略时从零开始。
final class OpenTopic implements Command {
  const OpenTopic({required this.sessionId, this.at, this.continueFrom, this.archivePrevious, this.proposal, this.runtimeId, this.config, this.title, this.message});

  factory OpenTopic.fromJson(Object? json) {
    final o = JsonObject(json, 'OpenTopic');
    return OpenTopic(
      sessionId: o.required('sessionId', asString),
      at: o.optional('at', ForkPoint.fromJson),
      continueFrom: o.optional('continueFrom', asString),
      archivePrevious: o.optional('archivePrevious', asBool),
      proposal: o.optional('proposal', TopicProposalRef.fromJson),
      runtimeId: o.optional('runtimeId', asString),
      config: o.optional('config', SessionConfig.fromJson),
      title: o.optional('title', asString),
      message: o.optional('message', TopicMessage.fromJson),
    );
  }

  /// Super Agent 的会话 ID。
  final String sessionId;
  final ForkPoint? at;
  /// 接着这个话题开，它须属于同一个 Super Agent。
  final String? continueFrom;
  /// 同时归档 continueFrom 指定的话题。
  final bool? archivePrevious;
  final TopicProposalRef? proposal;
  final String? runtimeId;
  final SessionConfig? config;
  final String? title;
  final TopicMessage? message;

  @override
  Map<String, Object?> toJson() => {
    'type': 'OpenTopic',
    'sessionId': sessionId,
    if (at case final v?) 'at': v.toJson(),
    'continueFrom': ?continueFrom,
    'archivePrevious': ?archivePrevious,
    if (proposal case final v?) 'proposal': v.toJson(),
    'runtimeId': ?runtimeId,
    if (config case final v?) 'config': v.toJson(),
    'title': ?title,
    if (message case final v?) 'message': v.toJson(),
  };
}

/// topicProposal 条目中的一项。标题和第一句话取自该项。
final class TopicProposalRef {
  const TopicProposalRef({required this.itemId, required this.topicId, this.retryFirstMessage});

  factory TopicProposalRef.fromJson(Object? json) {
    final o = JsonObject(json);
    return TopicProposalRef(
      itemId: o.required('itemId', asString),
      topicId: o.required('topicId', asString),
      retryFirstMessage: o.optional('retryFirstMessage', asBool),
    );
  }

  final String itemId;
  final String topicId;
  /// 用户明确要求在已建话题里重发未发出的首句。
  final bool? retryFirstMessage;

  Map<String, Object?> toJson() => {
    'itemId': itemId,
    'topicId': topicId,
    'retryFirstMessage': ?retryFirstMessage,
  };
}

/// 话题的第一条消息，各字段含义同 SendTurn。
final class TopicMessage {
  const TopicMessage({required this.text, this.attachments, this.references, this.remoteReferences, this.resourceReferences, this.partners});

  factory TopicMessage.fromJson(Object? json) {
    final o = JsonObject(json);
    return TopicMessage(
      text: o.required('text', asString),
      attachments: o.optional('attachments', listOf(asString)),
      references: o.optional('references', listOf(asString)),
      remoteReferences: o.optional('remoteReferences', listOf(RemoteSessionReferencesItem.fromJson)),
      resourceReferences: o.optional('resourceReferences', listOf(ResourceReference.fromJson)),
      partners: o.optional('partners', listOf(PartnerRef.fromJson)),
    );
  }

  final String text;
  final List<String>? attachments;
  final List<String>? references;
  final List<RemoteSessionReferencesItem>? remoteReferences;
  final List<ResourceReference>? resourceReferences;
  final List<PartnerRef>? partners;

  Map<String, Object?> toJson() => {
    'text': text,
    'attachments': ?attachments,
    'references': ?references,
    if (remoteReferences case final v?) 'remoteReferences': [for (final e in v) e.toJson()],
    if (resourceReferences case final v?) 'resourceReferences': [for (final e in v) e.toJson()],
    if (partners case final v?) 'partners': [for (final e in v) e.toJson()],
  };
}

final class RemoteSessionReferencesItem {
  const RemoteSessionReferencesItem({required this.peerId, required this.sessionId, this.title});

  factory RemoteSessionReferencesItem.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteSessionReferencesItem(
      peerId: o.required('peerId', asString),
      sessionId: o.required('sessionId', asString),
      title: o.optional('title', asString),
    );
  }

  final String peerId;
  final String sessionId;
  final String? title;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
    'sessionId': sessionId,
    'title': ?title,
  };
}

final class ResourceReference {
  const ResourceReference({required this.pluginId, required this.kind, required this.id, required this.title, this.source, this.start});

  factory ResourceReference.fromJson(Object? json) {
    final o = JsonObject(json);
    return ResourceReference(
      pluginId: o.required('pluginId', asString),
      kind: o.required('kind', asString),
      id: o.required('id', asString),
      title: o.required('title', asString),
      source: o.optional('source', ResourceSource.fromJson),
      start: o.optional('start', asBool),
    );
  }

  final String pluginId;
  final String kind;
  final String id;
  final String title;
  final ResourceSource? source;
  /// 仅工作台待办可传 true，表示开始做。
  final bool? start;

  Map<String, Object?> toJson() => {
    'pluginId': pluginId,
    'kind': kind,
    'id': id,
    'title': title,
    if (source case final v?) 'source': v.toJson(),
    'start': ?start,
  };
}

final class ResourceSource {
  const ResourceSource({required this.deviceId, required this.name, required this.grant});

  factory ResourceSource.fromJson(Object? json) {
    final o = JsonObject(json);
    return ResourceSource(
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
      grant: o.required('grant', asString),
    );
  }

  final String deviceId;
  final String name;
  final String grant;

  Map<String, Object?> toJson() => {
    'deviceId': deviceId,
    'name': name,
    'grant': grant,
  };
}

/// 派活或 @ 时的搭档。之后改名或删除，这里不变。
final class PartnerRef {
  const PartnerRef({required this.id, required this.name});

  factory PartnerRef.fromJson(Object? json) {
    final o = JsonObject(json);
    return PartnerRef(
      id: o.required('id', asString),
      name: o.required('name', asString),
    );
  }

  final String id;
  final String name;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
  };
}

/// 仅限 MCP。Super Agent 在当前活跃轮次提议话题，由用户决定是否开始。
final class ProposeTopics implements Command {
  const ProposeTopics({required this.sessionId, required this.topics});

  factory ProposeTopics.fromJson(Object? json) {
    final o = JsonObject(json, 'ProposeTopics');
    return ProposeTopics(
      sessionId: o.required('sessionId', asString),
      topics: o.required('topics', listOf(TopicDraft.fromJson)),
    );
  }

  final String sessionId;
  final List<TopicDraft> topics;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ProposeTopics',
    'sessionId': sessionId,
    'topics': [for (final e in topics) e.toJson()],
  };
}

final class TopicDraft {
  const TopicDraft({required this.title, required this.message, required this.toDecide});

  factory TopicDraft.fromJson(Object? json) {
    final o = JsonObject(json);
    return TopicDraft(
      title: o.required('title', asString),
      message: o.required('message', asString),
      toDecide: o.required('toDecide', asString),
    );
  }

  final String title;
  /// 开始后发出的第一句话。
  final String message;
  /// 这个话题要定的事。
  final String toDecide;

  Map<String, Object?> toJson() => {
    'title': title,
    'message': message,
    'toDecide': toDecide,
  };
}

/// 仅限 MCP。话题在当前活跃轮次交回结论，可以多次交回。
final class SubmitTopic implements Command {
  const SubmitTopic({required this.sessionId, required this.conclusion, this.evidence, this.noEvidenceReason, this.tasks, this.files});

  factory SubmitTopic.fromJson(Object? json) {
    final o = JsonObject(json, 'SubmitTopic');
    return SubmitTopic(
      sessionId: o.required('sessionId', asString),
      conclusion: o.required('conclusion', asString),
      evidence: o.optional('evidence', listOf(asString)),
      noEvidenceReason: o.optional('noEvidenceReason', asString),
      tasks: o.optional('tasks', listOf(TopicTask.fromJson)),
      files: o.optional('files', listOf(asString)),
    );
  }

  final String sessionId;
  final String conclusion;
  final List<String>? evidence;
  final String? noEvidenceReason;
  /// 聊清楚后还要做的事，没有时为空数组。工具要求必填。
  final List<TopicTask>? tasks;
  final List<String>? files;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SubmitTopic',
    'sessionId': sessionId,
    'conclusion': conclusion,
    'evidence': ?evidence,
    'noEvidenceReason': ?noEvidenceReason,
    if (tasks case final v?) 'tasks': [for (final e in v) e.toJson()],
    'files': ?files,
  };
}

/// 话题交回的一件后续任务。
final class TopicTask {
  const TopicTask({required this.title, required this.request, this.decision});

  factory TopicTask.fromJson(Object? json) {
    final o = JsonObject(json);
    return TopicTask(
      title: o.required('title', asString),
      request: o.required('request', asString),
      decision: o.optional('decision', asString),
    );
  }

  final String title;
  final String request;
  /// 还要用户决定的事。
  final String? decision;

  Map<String, Object?> toJson() => {
    'title': title,
    'request': request,
    'decision': ?decision,
  };
}

/// 仅限 MCP。在当前活跃轮次写一张提问卡，不等待回答。
final class AskQuestions implements Command {
  const AskQuestions({required this.sessionId, required this.questions});

  factory AskQuestions.fromJson(Object? json) {
    final o = JsonObject(json, 'AskQuestions');
    return AskQuestions(
      sessionId: o.required('sessionId', asString),
      questions: o.required('questions', listOf(BatchQuestion.fromJson)),
    );
  }

  final String sessionId;
  final List<BatchQuestion> questions;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AskQuestions',
    'sessionId': sessionId,
    'questions': [for (final e in questions) e.toJson()],
  };
}

final class BatchQuestion {
  const BatchQuestion({required this.question, required this.title, required this.options});

  factory BatchQuestion.fromJson(Object? json) {
    final o = JsonObject(json);
    return BatchQuestion(
      question: o.required('question', asString),
      title: o.required('title', asString),
      options: o.required('options', listOf(BatchOption.fromJson)),
    );
  }

  final String question;
  /// 处理后显示记录用的短名。
  final String title;
  /// 第一项是推荐。自己输入由客户端固定加在最后，不列在这里。
  final List<BatchOption> options;

  Map<String, Object?> toJson() => {
    'question': question,
    'title': title,
    'options': [for (final e in options) e.toJson()],
  };
}

final class BatchOption {
  const BatchOption({required this.label, required this.description});

  factory BatchOption.fromJson(Object? json) {
    final o = JsonObject(json);
    return BatchOption(
      label: o.required('label', asString),
      description: o.required('description', asString),
    );
  }

  final String label;
  /// 一句取舍。
  final String description;

  Map<String, Object?> toJson() => {
    'label': label,
    'description': description,
  };
}

final class SetUnattended implements Command {
  const SetUnattended({required this.sessionId, required this.enabled});

  factory SetUnattended.fromJson(Object? json) {
    final o = JsonObject(json, 'SetUnattended');
    return SetUnattended(
      sessionId: o.required('sessionId', asString),
      enabled: o.required('enabled', asBool),
    );
  }

  final String sessionId;
  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetUnattended',
    'sessionId': sessionId,
    'enabled': enabled,
  };
}

final class ListSessions implements Command {
  const ListSessions({this.projectId, this.includeArchived, this.subscribe});

  factory ListSessions.fromJson(Object? json) {
    final o = JsonObject(json, 'ListSessions');
    return ListSessions(
      projectId: o.optional('projectId', asString),
      includeArchived: o.optional('includeArchived', asBool),
      subscribe: o.optional('subscribe', asBool),
    );
  }

  final String? projectId;
  final bool? includeArchived;
  final bool? subscribe;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListSessions',
    'projectId': ?projectId,
    'includeArchived': ?includeArchived,
    'subscribe': ?subscribe,
  };
}

final class ListImportableSessions implements Command {
  const ListImportableSessions({required this.projectId});

  factory ListImportableSessions.fromJson(Object? json) {
    final o = JsonObject(json, 'ListImportableSessions');
    return ListImportableSessions(
      projectId: o.required('projectId', asString),
    );
  }

  final String projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListImportableSessions',
    'projectId': projectId,
  };
}

final class ImportSession implements Command {
  const ImportSession({required this.projectId, required this.runtimeId, required this.nativeSessionId});

  factory ImportSession.fromJson(Object? json) {
    final o = JsonObject(json, 'ImportSession');
    return ImportSession(
      projectId: o.required('projectId', asString),
      runtimeId: o.required('runtimeId', asString),
      nativeSessionId: o.required('nativeSessionId', asString),
    );
  }

  final String projectId;
  final String runtimeId;
  final String nativeSessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ImportSession',
    'projectId': projectId,
    'runtimeId': runtimeId,
    'nativeSessionId': nativeSessionId,
  };
}

final class UpdateSession implements Command {
  const UpdateSession({required this.sessionId, this.title, this.archived, this.stopBackground, this.pinned, this.pin, this.snoozedUntil, this.readSeq, this.group});

  factory UpdateSession.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateSession');
    return UpdateSession(
      sessionId: o.required('sessionId', asString),
      title: o.optional('title', asString),
      archived: o.optional('archived', asBool),
      stopBackground: o.optional('stopBackground', asBool),
      pinned: o.optional('pinned', asBool),
      pin: o.optional('pin', nullable(PinScope.fromJson)),
      snoozedUntil: o.optional('snoozedUntil', nullable(asInt)),
      readSeq: o.optional('readSeq', nullable(asInt)),
      group: o.optional('group', nullable(Group.fromJson)),
    );
  }

  final String sessionId;
  final String? title;
  final bool? archived;
  /// 用户确认归档时停止原生后台工作。
  final bool? stopBackground;
  final bool? pinned;
  final Nullable<PinScope>? pin;
  final Nullable<int>? snoozedUntil;
  /// 设置已读位置，允许回退，传 null 清除。
  final Nullable<int>? readSeq;
  final Nullable<Group>? group;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateSession',
    'sessionId': sessionId,
    'title': ?title,
    'archived': ?archived,
    'stopBackground': ?stopBackground,
    'pinned': ?pinned,
    if (pin case final v?) 'pin': switch (v.value) { final v? => v.value, _ => null },
    if (snoozedUntil case final v?) 'snoozedUntil': v.value,
    if (readSeq case final v?) 'readSeq': v.value,
    if (group case final v?) 'group': switch (v.value) { final v? => v.toJson(), _ => null },
  };
}

enum PinScope {
  global('global'),
  device('device'),
  project('project');

  const PinScope(this.value);
  factory PinScope.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 永久删除 Super Agent 及其名下全部话题和本机派出的任务，无法恢复。
final class DeleteSession implements Command {
  const DeleteSession({required this.sessionId});

  factory DeleteSession.fromJson(Object? json) {
    final o = JsonObject(json, 'DeleteSession');
    return DeleteSession(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DeleteSession',
    'sessionId': sessionId,
  };
}

final class SendTurn implements Command {
  const SendTurn({this.references, this.remoteReferences, this.resourceReferences, this.partners, required this.sessionId, this.attachments, this.answers, this.skipQuestions, required this.text, this.config});

  factory SendTurn.fromJson(Object? json) {
    final o = JsonObject(json, 'SendTurn');
    return SendTurn(
      references: o.optional('references', listOf(asString)),
      remoteReferences: o.optional('remoteReferences', listOf(RemoteSessionReferencesItem.fromJson)),
      resourceReferences: o.optional('resourceReferences', listOf(ResourceReference.fromJson)),
      partners: o.optional('partners', listOf(PartnerRef.fromJson)),
      sessionId: o.required('sessionId', asString),
      attachments: o.optional('attachments', listOf(asString)),
      answers: o.optional('answers', QuestionBatchAnswers.fromJson),
      skipQuestions: o.optional('skipQuestions', listOf(asString)),
      text: o.required('text', asString),
      config: o.optional('config', SessionConfig.fromJson),
    );
  }

  final List<String>? references;
  final List<RemoteSessionReferencesItem>? remoteReferences;
  final List<ResourceReference>? resourceReferences;
  final List<PartnerRef>? partners;
  final String sessionId;
  final List<String>? attachments;
  final QuestionBatchAnswers? answers;
  /// 发送时已看到的待答问题 ID，空数组表示不跳过任何问题。仅限本对话。
  final List<String>? skipQuestions;
  final String text;
  final SessionConfig? config;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SendTurn',
    'references': ?references,
    if (remoteReferences case final v?) 'remoteReferences': [for (final e in v) e.toJson()],
    if (resourceReferences case final v?) 'resourceReferences': [for (final e in v) e.toJson()],
    if (partners case final v?) 'partners': [for (final e in v) e.toJson()],
    'sessionId': sessionId,
    'attachments': ?attachments,
    if (answers case final v?) 'answers': v.toJson(),
    'skipQuestions': ?skipQuestions,
    'text': text,
    if (config case final v?) 'config': v.toJson(),
  };
}

/// 随用户消息提交的提问卡回答。
final class QuestionBatchAnswers {
  const QuestionBatchAnswers({required this.itemId, required this.results});

  factory QuestionBatchAnswers.fromJson(Object? json) {
    final o = JsonObject(json);
    return QuestionBatchAnswers(
      itemId: o.required('itemId', asString),
      results: o.required('results', listOf(BatchResult.fromJson)),
    );
  }

  /// questionBatch 条目的 ID。
  final String itemId;
  final List<BatchResult> results;

  Map<String, Object?> toJson() => {
    'itemId': itemId,
    'results': [for (final e in results) e.toJson()],
  };
}

/// 选了某项带 option，自己输入带 text，没答为空对象。
final class BatchResult {
  const BatchResult({this.option, this.text});

  factory BatchResult.fromJson(Object? json) {
    final o = JsonObject(json);
    return BatchResult(
      option: o.optional('option', asInt),
      text: o.optional('text', asString),
    );
  }

  /// 所选选项的下标，从 0 开始。
  final int? option;
  final String? text;

  Map<String, Object?> toJson() => {
    'option': ?option,
    'text': ?text,
  };
}

final class ReadReference implements Command {
  const ReadReference({required this.sessionId, this.cursor});

  factory ReadReference.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadReference');
    return ReadReference(
      sessionId: o.required('sessionId', asString),
      cursor: o.optional('cursor', asString),
    );
  }

  final String sessionId;
  final String? cursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadReference',
    'sessionId': sessionId,
    'cursor': ?cursor,
  };
}

/// 仅限本机 MCP。给用户 @ 过、来过信或自己派出的会话发消息，对方忙时由 daemon 插话或排队。
final class SendSessionMessage implements Command {
  const SendSessionMessage({required this.sessionId, required this.text});

  factory SendSessionMessage.fromJson(Object? json) {
    final o = JsonObject(json, 'SendSessionMessage');
    return SendSessionMessage(
      sessionId: o.required('sessionId', asString),
      text: o.required('text', asString),
    );
  }

  final String sessionId;
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SendSessionMessage',
    'sessionId': sessionId,
    'text': text,
  };
}

final class SteerTurn implements Command {
  const SteerTurn({this.references, this.remoteReferences, this.resourceReferences, this.partners, required this.sessionId, required this.turnId, this.attachments, this.answers, this.skipQuestions, required this.text});

  factory SteerTurn.fromJson(Object? json) {
    final o = JsonObject(json, 'SteerTurn');
    return SteerTurn(
      references: o.optional('references', listOf(asString)),
      remoteReferences: o.optional('remoteReferences', listOf(RemoteSessionReferencesItem.fromJson)),
      resourceReferences: o.optional('resourceReferences', listOf(ResourceReference.fromJson)),
      partners: o.optional('partners', listOf(PartnerRef.fromJson)),
      sessionId: o.required('sessionId', asString),
      turnId: o.required('turnId', asString),
      attachments: o.optional('attachments', listOf(asString)),
      answers: o.optional('answers', QuestionBatchAnswers.fromJson),
      skipQuestions: o.optional('skipQuestions', listOf(asString)),
      text: o.required('text', asString),
    );
  }

  final List<String>? references;
  final List<RemoteSessionReferencesItem>? remoteReferences;
  final List<ResourceReference>? resourceReferences;
  final List<PartnerRef>? partners;
  final String sessionId;
  final String turnId;
  final List<String>? attachments;
  final QuestionBatchAnswers? answers;
  /// 发送时已看到的待答问题 ID，空数组表示不跳过任何问题。仅限本对话。
  final List<String>? skipQuestions;
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SteerTurn',
    'references': ?references,
    if (remoteReferences case final v?) 'remoteReferences': [for (final e in v) e.toJson()],
    if (resourceReferences case final v?) 'resourceReferences': [for (final e in v) e.toJson()],
    if (partners case final v?) 'partners': [for (final e in v) e.toJson()],
    'sessionId': sessionId,
    'turnId': turnId,
    'attachments': ?attachments,
    if (answers case final v?) 'answers': v.toJson(),
    'skipQuestions': ?skipQuestions,
    'text': text,
  };
}

final class UploadAttachment implements Command {
  const UploadAttachment({required this.attachmentId, required this.name, required this.size, required this.offset, required this.data});

  factory UploadAttachment.fromJson(Object? json) {
    final o = JsonObject(json, 'UploadAttachment');
    return UploadAttachment(
      attachmentId: o.required('attachmentId', asString),
      name: o.required('name', asString),
      size: o.required('size', asInt),
      offset: o.required('offset', asInt),
      data: o.required('data', asString),
    );
  }

  final String attachmentId;
  final String name;
  final int size;
  final int offset;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UploadAttachment',
    'attachmentId': attachmentId,
    'name': name,
    'size': size,
    'offset': offset,
    'data': data,
  };
}

final class ReadAttachment implements Command {
  const ReadAttachment({required this.attachmentId, this.offset});

  factory ReadAttachment.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadAttachment');
    return ReadAttachment(
      attachmentId: o.required('attachmentId', asString),
      offset: o.optional('offset', asInt),
    );
  }

  final String attachmentId;
  final int? offset;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadAttachment',
    'attachmentId': attachmentId,
    'offset': ?offset,
  };
}

final class ReadSessionImage implements Command {
  const ReadSessionImage({required this.sessionId, this.path, this.replyId, this.itemId, this.contentIndex, this.version, this.offset});

  factory ReadSessionImage.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadSessionImage');
    return ReadSessionImage(
      sessionId: o.required('sessionId', asString),
      path: o.optional('path', asString),
      replyId: o.optional('replyId', asString),
      itemId: o.optional('itemId', asString),
      contentIndex: o.optional('contentIndex', asInt),
      version: o.optional('version', asString),
      offset: o.optional('offset', asInt),
    );
  }

  final String sessionId;
  /// 工作目录内的图片路径。带 replyId 时，目录外的绝对路径仅用于匹配已有读图记录。
  final String? path;
  /// 包含图片的 Agent 回复条目 ID。只匹配同一对话中这条回复之前的读图记录，目录外的原图可跨轮复用。
  final String? replyId;
  /// 已成功的读图工具条目。路径由 daemon 查证，不接受客户端指定。
  final String? itemId;
  /// 工具结果中内嵌图片的下标。
  final int? contentIndex;
  /// 未带版本时只返回缩略图。取原图须带缩略图返回的版本。
  final String? version;
  final int? offset;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadSessionImage',
    'sessionId': sessionId,
    'path': ?path,
    'replyId': ?replyId,
    'itemId': ?itemId,
    'contentIndex': ?contentIndex,
    'version': ?version,
    'offset': ?offset,
  };
}

final class ReadArtifactFile implements Command, ResourceCommand {
  const ReadArtifactFile({this.sessionId, required this.source, this.noteId, this.draftId, this.artifactId, this.artifactVersion, this.projectId, required this.path, this.version, this.offset});

  factory ReadArtifactFile.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadArtifactFile');
    return ReadArtifactFile(
      sessionId: o.optional('sessionId', asString),
      source: o.required('source', ReadArtifactFileSource.fromJson),
      noteId: o.optional('noteId', asString),
      draftId: o.optional('draftId', asString),
      artifactId: o.optional('artifactId', asString),
      artifactVersion: o.optional('artifactVersion', asInt),
      projectId: o.optional('projectId', asString),
      path: o.required('path', asString),
      version: o.optional('version', asString),
      offset: o.optional('offset', asInt),
    );
  }

  final String? sessionId;
  final ReadArtifactFileSource source;
  final String? noteId;
  final String? draftId;
  final String? artifactId;
  final int? artifactVersion;
  /// Domo 或话题负责的项目。省略时使用会话工作目录。
  final String? projectId;
  /// 相对根目录的文件路径。
  final String path;
  final String? version;
  final int? offset;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadArtifactFile',
    'sessionId': ?sessionId,
    'source': source.value,
    'noteId': ?noteId,
    'draftId': ?draftId,
    'artifactId': ?artifactId,
    'artifactVersion': ?artifactVersion,
    'projectId': ?projectId,
    'path': path,
    'version': ?version,
    'offset': ?offset,
  };
}

enum ReadArtifactFileSource {
  file('file'),
  artifact('artifact'),
  note('note');

  const ReadArtifactFileSource(this.value);
  factory ReadArtifactFileSource.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ListArtifacts implements Command {
  const ListArtifacts({this.projectId, this.sessionId, this.query, this.limit});

  factory ListArtifacts.fromJson(Object? json) {
    final o = JsonObject(json, 'ListArtifacts');
    return ListArtifacts(
      projectId: o.optional('projectId', asString),
      sessionId: o.optional('sessionId', asString),
      query: o.optional('query', asString),
      limit: o.optional('limit', asInt),
    );
  }

  final String? projectId;
  final String? sessionId;
  final String? query;
  final int? limit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListArtifacts',
    'projectId': ?projectId,
    'sessionId': ?sessionId,
    'query': ?query,
    'limit': ?limit,
  };
}

final class GetArtifact implements Command, ResourceCommand {
  const GetArtifact({required this.artifactId, this.version});

  factory GetArtifact.fromJson(Object? json) {
    final o = JsonObject(json, 'GetArtifact');
    return GetArtifact(
      artifactId: o.required('artifactId', asString),
      version: o.optional('version', asInt),
    );
  }

  final String artifactId;
  final int? version;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetArtifact',
    'artifactId': artifactId,
    'version': ?version,
  };
}

final class DeleteArtifact implements Command {
  const DeleteArtifact({required this.artifactId});

  factory DeleteArtifact.fromJson(Object? json) {
    final o = JsonObject(json, 'DeleteArtifact');
    return DeleteArtifact(
      artifactId: o.required('artifactId', asString),
    );
  }

  final String artifactId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DeleteArtifact',
    'artifactId': artifactId,
  };
}

final class GrantResource implements Command {
  const GrantResource({required this.kind, required this.id, required this.deviceId});

  factory GrantResource.fromJson(Object? json) {
    final o = JsonObject(json, 'GrantResource');
    return GrantResource(
      kind: o.required('kind', ResourceKind.fromJson),
      id: o.required('id', asString),
      deviceId: o.required('deviceId', asString),
    );
  }

  final ResourceKind kind;
  final String id;
  final String deviceId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GrantResource',
    'kind': kind.value,
    'id': id,
    'deviceId': deviceId,
  };
}

enum ResourceKind {
  todo('todo'),
  note('note'),
  artifact('artifact');

  const ResourceKind(this.value);
  factory ResourceKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class UseResource implements Command {
  const UseResource({required this.grant, required this.command});

  factory UseResource.fromJson(Object? json) {
    final o = JsonObject(json, 'UseResource');
    return UseResource(
      grant: o.required('grant', asString),
      command: o.required('command', ResourceCommand.fromJson),
    );
  }

  final String grant;
  final ResourceCommand command;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UseResource',
    'grant': grant,
    'command': command.toJson(),
  };
}

sealed class ResourceCommand {
  factory ResourceCommand.fromJson(Object? json) => switch (tagOf(json)) {
    'GetTodo' => GetTodo.fromJson(json),
    'UpdateTodo' => UpdateTodo.fromJson(json),
    'StartTodo' => StartTodo.fromJson(json),
    'GetNote' => GetNote.fromJson(json),
    'UseNote' => UseNote.fromJson(json),
    'GetArtifact' => GetArtifact.fromJson(json),
    'ReadArtifactFile' => ReadArtifactFile.fromJson(json),
    'UploadArtifactFile' => UploadArtifactFile.fromJson(json),
    'PublishArtifactVersion' => PublishArtifactVersion.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class GetTodo implements Command, ResourceCommand {
  const GetTodo({required this.todoId});

  factory GetTodo.fromJson(Object? json) {
    final o = JsonObject(json, 'GetTodo');
    return GetTodo(
      todoId: o.required('todoId', asString),
    );
  }

  final String todoId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetTodo',
    'todoId': todoId,
  };
}

final class UpdateTodo implements Command, ResourceCommand {
  const UpdateTodo({required this.todoId, this.title, this.description, this.projectId, this.quadrant, this.dueDate, this.noteId, this.status});

  factory UpdateTodo.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateTodo');
    return UpdateTodo(
      todoId: o.required('todoId', asString),
      title: o.optional('title', asString),
      description: o.optional('description', nullable(asString)),
      projectId: o.optional('projectId', nullable(asString)),
      quadrant: o.optional('quadrant', nullable(TodoQuadrant.fromJson)),
      dueDate: o.optional('dueDate', nullable(asString)),
      noteId: o.optional('noteId', nullable(asString)),
      status: o.optional('status', TodoStatus.fromJson),
    );
  }

  final String todoId;
  final String? title;
  final Nullable<String>? description;
  final Nullable<String>? projectId;
  final Nullable<TodoQuadrant>? quadrant;
  final Nullable<String>? dueDate;
  final Nullable<String>? noteId;
  final TodoStatus? status;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateTodo',
    'todoId': todoId,
    'title': ?title,
    if (description case final v?) 'description': v.value,
    if (projectId case final v?) 'projectId': v.value,
    if (quadrant case final v?) 'quadrant': switch (v.value) { final v? => v.value, _ => null },
    if (dueDate case final v?) 'dueDate': v.value,
    if (noteId case final v?) 'noteId': v.value,
    if (status case final v?) 'status': v.value,
  };
}

enum TodoQuadrant {
  importantUrgent('importantUrgent'),
  importantNotUrgent('importantNotUrgent'),
  notImportantUrgent('notImportantUrgent'),
  notImportantNotUrgent('notImportantNotUrgent');

  const TodoQuadrant(this.value);
  factory TodoQuadrant.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum TodoStatus {
  pending('pending'),
  inProgress('inProgress'),
  completed('completed');

  const TodoStatus(this.value);
  factory TodoStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class StartTodo implements ResourceCommand {
  const StartTodo({required this.todoId, required this.session});

  factory StartTodo.fromJson(Object? json) {
    final o = JsonObject(json, 'StartTodo');
    return StartTodo(
      todoId: o.required('todoId', asString),
      session: o.required('session', WorkbenchSession.fromJson),
    );
  }

  final String todoId;
  final WorkbenchSession session;

  @override
  Map<String, Object?> toJson() => {
    'type': 'StartTodo',
    'todoId': todoId,
    'session': session.toJson(),
  };
}

final class WorkbenchSession {
  const WorkbenchSession({required this.deviceId, required this.sessionId, required this.title, required this.usedAt});

  factory WorkbenchSession.fromJson(Object? json) {
    final o = JsonObject(json);
    return WorkbenchSession(
      deviceId: o.required('deviceId', asString),
      sessionId: o.required('sessionId', asString),
      title: o.required('title', asString),
      usedAt: o.required('usedAt', asInt),
    );
  }

  final String deviceId;
  final String sessionId;
  final String title;
  final int usedAt;

  Map<String, Object?> toJson() => {
    'deviceId': deviceId,
    'sessionId': sessionId,
    'title': title,
    'usedAt': usedAt,
  };
}

final class GetNote implements Command, ResourceCommand {
  const GetNote({required this.noteId});

  factory GetNote.fromJson(Object? json) {
    final o = JsonObject(json, 'GetNote');
    return GetNote(
      noteId: o.required('noteId', asString),
    );
  }

  final String noteId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetNote',
    'noteId': noteId,
  };
}

final class UseNote implements ResourceCommand {
  const UseNote({required this.noteId, required this.session, this.project});

  factory UseNote.fromJson(Object? json) {
    final o = JsonObject(json, 'UseNote');
    return UseNote(
      noteId: o.required('noteId', asString),
      session: o.required('session', WorkbenchSession.fromJson),
      project: o.optional('project', WorkbenchProject.fromJson),
    );
  }

  final String noteId;
  final WorkbenchSession session;
  final WorkbenchProject? project;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UseNote',
    'noteId': noteId,
    'session': session.toJson(),
    if (project case final v?) 'project': v.toJson(),
  };
}

final class WorkbenchProject {
  const WorkbenchProject({required this.deviceId, required this.projectId, required this.name});

  factory WorkbenchProject.fromJson(Object? json) {
    final o = JsonObject(json);
    return WorkbenchProject(
      deviceId: o.required('deviceId', asString),
      projectId: o.required('projectId', asString),
      name: o.required('name', asString),
    );
  }

  final String deviceId;
  final String projectId;
  final String name;

  Map<String, Object?> toJson() => {
    'deviceId': deviceId,
    'projectId': projectId,
    'name': name,
  };
}

final class UploadArtifactFile implements ResourceCommand {
  const UploadArtifactFile({required this.artifactId, required this.uploadId, required this.path, required this.size, required this.offset, required this.data});

  factory UploadArtifactFile.fromJson(Object? json) {
    final o = JsonObject(json, 'UploadArtifactFile');
    return UploadArtifactFile(
      artifactId: o.required('artifactId', asString),
      uploadId: o.required('uploadId', asString),
      path: o.required('path', asString),
      size: o.required('size', asInt),
      offset: o.required('offset', asInt),
      data: o.required('data', asString),
    );
  }

  final String artifactId;
  final String uploadId;
  final String path;
  final int size;
  final int offset;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UploadArtifactFile',
    'artifactId': artifactId,
    'uploadId': uploadId,
    'path': path,
    'size': size,
    'offset': offset,
    'data': data,
  };
}

final class PublishArtifactVersion implements ResourceCommand {
  const PublishArtifactVersion({required this.artifactId, required this.uploadId, required this.entry, this.title});

  factory PublishArtifactVersion.fromJson(Object? json) {
    final o = JsonObject(json, 'PublishArtifactVersion');
    return PublishArtifactVersion(
      artifactId: o.required('artifactId', asString),
      uploadId: o.required('uploadId', asString),
      entry: o.required('entry', asString),
      title: o.optional('title', asString),
    );
  }

  final String artifactId;
  final String uploadId;
  final String entry;
  final String? title;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PublishArtifactVersion',
    'artifactId': artifactId,
    'uploadId': uploadId,
    'entry': entry,
    'title': ?title,
  };
}

final class ResourceReply implements Command {
  const ResourceReply({required this.callId, required this.data});

  factory ResourceReply.fromJson(Object? json) {
    final o = JsonObject(json, 'ResourceReply');
    return ResourceReply(
      callId: o.required('callId', asString),
      data: o.required('data', ResourceReplyData.fromJson),
    );
  }

  final String callId;
  final ResourceReplyData data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResourceReply',
    'callId': callId,
    'data': data.toJson(),
  };
}

sealed class ResourceReplyData {
  factory ResourceReplyData.fromJson(Object? json) => switch (tagOf(json)) {
    'ResourceResult' => ResourceResult.fromJson(json),
    'CommandError' => CommandError.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class ResourceResult implements ResourceReplyData, CommandResult {
  const ResourceResult({required this.result});

  factory ResourceResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ResourceResult');
    return ResourceResult(
      result: o.required('result', ResourceCommandResult.fromJson),
    );
  }

  final ResourceCommandResult result;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResourceResult',
    'result': result.toJson(),
  };
}

sealed class ResourceCommandResult {
  factory ResourceCommandResult.fromJson(Object? json) => switch (tagOf(json)) {
    'TodoResult' => TodoResult.fromJson(json),
    'NoteDetailResult' => NoteDetailResult.fromJson(json),
    'ArtifactDetailResult' => ArtifactDetailResult.fromJson(json),
    'ArtifactFileData' => ArtifactFileData.fromJson(json),
    'ArtifactPublished' => ArtifactPublished.fromJson(json),
    'Ok' => Ok.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class TodoResult implements ResourceCommandResult, CommandResult {
  const TodoResult({this.previousStatus, required this.todo});

  factory TodoResult.fromJson(Object? json) {
    final o = JsonObject(json, 'TodoResult');
    return TodoResult(
      previousStatus: o.optional('previousStatus', TodoStatus.fromJson),
      todo: o.required('todo', TodoSummary.fromJson),
    );
  }

  final TodoStatus? previousStatus;
  final TodoSummary todo;

  @override
  Map<String, Object?> toJson() => {
    'type': 'TodoResult',
    if (previousStatus case final v?) 'previousStatus': v.value,
    'todo': todo.toJson(),
  };
}

final class TodoSummary {
  const TodoSummary({required this.id, required this.title, this.description, this.projectId, this.quadrant, this.dueDate, required this.status, this.note, required this.sessions, required this.createdAt, required this.updatedAt, this.completedAt});

  factory TodoSummary.fromJson(Object? json) {
    final o = JsonObject(json);
    return TodoSummary(
      id: o.required('id', asString),
      title: o.required('title', asString),
      description: o.optional('description', asString),
      projectId: o.optional('projectId', asString),
      quadrant: o.optional('quadrant', TodoQuadrant.fromJson),
      dueDate: o.optional('dueDate', asString),
      status: o.required('status', TodoStatus.fromJson),
      note: o.optional('note', TodoNote.fromJson),
      sessions: o.required('sessions', listOf(WorkbenchSession.fromJson)),
      createdAt: o.required('createdAt', asInt),
      updatedAt: o.required('updatedAt', asInt),
      completedAt: o.optional('completedAt', asInt),
    );
  }

  final String id;
  final String title;
  final String? description;
  final String? projectId;
  final TodoQuadrant? quadrant;
  final String? dueDate;
  final TodoStatus status;
  final TodoNote? note;
  final List<WorkbenchSession> sessions;
  final int createdAt;
  final int updatedAt;
  final int? completedAt;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'description': ?description,
    'projectId': ?projectId,
    if (quadrant case final v?) 'quadrant': v.value,
    'dueDate': ?dueDate,
    'status': status.value,
    if (note case final v?) 'note': v.toJson(),
    'sessions': [for (final e in sessions) e.toJson()],
    'createdAt': createdAt,
    'updatedAt': updatedAt,
    'completedAt': ?completedAt,
  };
}

final class TodoNote {
  const TodoNote({this.deviceId, required this.id, required this.title});

  factory TodoNote.fromJson(Object? json) {
    final o = JsonObject(json);
    return TodoNote(
      deviceId: o.optional('deviceId', asString),
      id: o.required('id', asString),
      title: o.required('title', asString),
    );
  }

  final String? deviceId;
  final String id;
  final String title;

  Map<String, Object?> toJson() => {
    'deviceId': ?deviceId,
    'id': id,
    'title': title,
  };
}

final class NoteDetailResult implements ResourceCommandResult, CommandResult {
  const NoteDetailResult({required this.note});

  factory NoteDetailResult.fromJson(Object? json) {
    final o = JsonObject(json, 'NoteDetailResult');
    return NoteDetailResult(
      note: o.required('note', NoteDetail.fromJson),
    );
  }

  final NoteDetail note;

  @override
  Map<String, Object?> toJson() => {
    'type': 'NoteDetailResult',
    'note': note.toJson(),
  };
}

final class NoteDetail {
  const NoteDetail({required this.id, required this.title, required this.kind, this.url, this.site, this.author, this.publishedDate, this.summary, this.coverPath, required this.imageCount, required this.totalBytes, required this.projects, required this.sessions, required this.createdAt, required this.updatedAt, required this.markdown});

  factory NoteDetail.fromJson(Object? json) {
    final o = JsonObject(json);
    return NoteDetail(
      id: o.required('id', asString),
      title: o.required('title', asString),
      kind: o.required('kind', NoteKind.fromJson),
      url: o.optional('url', asString),
      site: o.optional('site', asString),
      author: o.optional('author', asString),
      publishedDate: o.optional('publishedDate', asString),
      summary: o.optional('summary', asString),
      coverPath: o.optional('coverPath', asString),
      imageCount: o.required('imageCount', asInt),
      totalBytes: o.required('totalBytes', asInt),
      projects: o.required('projects', listOf(WorkbenchProject.fromJson)),
      sessions: o.required('sessions', listOf(WorkbenchSession.fromJson)),
      createdAt: o.required('createdAt', asInt),
      updatedAt: o.required('updatedAt', asInt),
      markdown: o.required('markdown', asString),
    );
  }

  final String id;
  final String title;
  final NoteKind kind;
  final String? url;
  final String? site;
  final String? author;
  final String? publishedDate;
  final String? summary;
  final String? coverPath;
  final int imageCount;
  final int totalBytes;
  final List<WorkbenchProject> projects;
  final List<WorkbenchSession> sessions;
  final int createdAt;
  final int updatedAt;
  final String markdown;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'kind': kind.value,
    'url': ?url,
    'site': ?site,
    'author': ?author,
    'publishedDate': ?publishedDate,
    'summary': ?summary,
    'coverPath': ?coverPath,
    'imageCount': imageCount,
    'totalBytes': totalBytes,
    'projects': [for (final e in projects) e.toJson()],
    'sessions': [for (final e in sessions) e.toJson()],
    'createdAt': createdAt,
    'updatedAt': updatedAt,
    'markdown': markdown,
  };
}

enum NoteKind {
  article('article'),
  markdown('markdown'),
  url('url');

  const NoteKind(this.value);
  factory NoteKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ArtifactDetailResult implements ResourceCommandResult, CommandResult {
  const ArtifactDetailResult({required this.artifact});

  factory ArtifactDetailResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ArtifactDetailResult');
    return ArtifactDetailResult(
      artifact: o.required('artifact', ArtifactDetail.fromJson),
    );
  }

  final ArtifactDetail artifact;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ArtifactDetailResult',
    'artifact': artifact.toJson(),
  };
}

final class ArtifactDetail {
  const ArtifactDetail({required this.id, required this.title, required this.kind, required this.latestVersion, required this.entry, required this.fileCount, required this.totalBytes, this.sourceSessionId, this.projectId, required this.createdAt, required this.updatedAt, required this.versions, this.files});

  factory ArtifactDetail.fromJson(Object? json) {
    final o = JsonObject(json);
    return ArtifactDetail(
      id: o.required('id', asString),
      title: o.required('title', asString),
      kind: o.required('kind', ArtifactKind.fromJson),
      latestVersion: o.required('latestVersion', asInt),
      entry: o.required('entry', asString),
      fileCount: o.required('fileCount', asInt),
      totalBytes: o.required('totalBytes', asInt),
      sourceSessionId: o.optional('sourceSessionId', asString),
      projectId: o.optional('projectId', asString),
      createdAt: o.required('createdAt', asInt),
      updatedAt: o.required('updatedAt', asInt),
      versions: o.required('versions', listOf(ArtifactVersionInfo.fromJson)),
      files: o.optional('files', listOf(ArtifactFileInfo.fromJson)),
    );
  }

  final String id;
  final String title;
  final ArtifactKind kind;
  final int latestVersion;
  final String entry;
  final int fileCount;
  final int totalBytes;
  final String? sourceSessionId;
  final String? projectId;
  final int createdAt;
  final int updatedAt;
  final List<ArtifactVersionInfo> versions;
  final List<ArtifactFileInfo>? files;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'kind': kind.value,
    'latestVersion': latestVersion,
    'entry': entry,
    'fileCount': fileCount,
    'totalBytes': totalBytes,
    'sourceSessionId': ?sourceSessionId,
    'projectId': ?projectId,
    'createdAt': createdAt,
    'updatedAt': updatedAt,
    'versions': [for (final e in versions) e.toJson()],
    if (files case final v?) 'files': [for (final e in v) e.toJson()],
  };
}

enum ArtifactKind {
  html('html'),
  canvas('canvas');

  const ArtifactKind(this.value);
  factory ArtifactKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ArtifactVersionInfo {
  const ArtifactVersionInfo({required this.version, required this.entry, required this.fileCount, required this.totalBytes, required this.createdAt});

  factory ArtifactVersionInfo.fromJson(Object? json) {
    final o = JsonObject(json);
    return ArtifactVersionInfo(
      version: o.required('version', asInt),
      entry: o.required('entry', asString),
      fileCount: o.required('fileCount', asInt),
      totalBytes: o.required('totalBytes', asInt),
      createdAt: o.required('createdAt', asInt),
    );
  }

  final int version;
  final String entry;
  final int fileCount;
  final int totalBytes;
  final int createdAt;

  Map<String, Object?> toJson() => {
    'version': version,
    'entry': entry,
    'fileCount': fileCount,
    'totalBytes': totalBytes,
    'createdAt': createdAt,
  };
}

final class ArtifactFileInfo {
  const ArtifactFileInfo({required this.path, required this.mimeType, required this.size});

  factory ArtifactFileInfo.fromJson(Object? json) {
    final o = JsonObject(json);
    return ArtifactFileInfo(
      path: o.required('path', asString),
      mimeType: o.required('mimeType', asString),
      size: o.required('size', asInt),
    );
  }

  final String path;
  final String mimeType;
  final int size;

  Map<String, Object?> toJson() => {
    'path': path,
    'mimeType': mimeType,
    'size': size,
  };
}

final class ArtifactFileData implements ResourceCommandResult, CommandResult {
  const ArtifactFileData({required this.version, required this.mimeType, required this.size, required this.offset, required this.data});

  factory ArtifactFileData.fromJson(Object? json) {
    final o = JsonObject(json, 'ArtifactFileData');
    return ArtifactFileData(
      version: o.required('version', asString),
      mimeType: o.required('mimeType', asString),
      size: o.required('size', asInt),
      offset: o.required('offset', asInt),
      data: o.required('data', asString),
    );
  }

  final String version;
  final String mimeType;
  final int size;
  final int offset;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ArtifactFileData',
    'version': version,
    'mimeType': mimeType,
    'size': size,
    'offset': offset,
    'data': data,
  };
}

final class ArtifactPublished implements ResourceCommandResult {
  const ArtifactPublished({required this.artifact});

  factory ArtifactPublished.fromJson(Object? json) {
    final o = JsonObject(json, 'ArtifactPublished');
    return ArtifactPublished(
      artifact: o.required('artifact', ArtifactSummary.fromJson),
    );
  }

  final ArtifactSummary artifact;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ArtifactPublished',
    'artifact': artifact.toJson(),
  };
}

final class ArtifactSummary {
  const ArtifactSummary({required this.id, required this.title, required this.kind, required this.latestVersion, required this.entry, required this.fileCount, required this.totalBytes, this.sourceSessionId, this.projectId, required this.createdAt, required this.updatedAt});

  factory ArtifactSummary.fromJson(Object? json) {
    final o = JsonObject(json);
    return ArtifactSummary(
      id: o.required('id', asString),
      title: o.required('title', asString),
      kind: o.required('kind', ArtifactKind.fromJson),
      latestVersion: o.required('latestVersion', asInt),
      entry: o.required('entry', asString),
      fileCount: o.required('fileCount', asInt),
      totalBytes: o.required('totalBytes', asInt),
      sourceSessionId: o.optional('sourceSessionId', asString),
      projectId: o.optional('projectId', asString),
      createdAt: o.required('createdAt', asInt),
      updatedAt: o.required('updatedAt', asInt),
    );
  }

  final String id;
  final String title;
  final ArtifactKind kind;
  final int latestVersion;
  final String entry;
  final int fileCount;
  final int totalBytes;
  final String? sourceSessionId;
  final String? projectId;
  final int createdAt;
  final int updatedAt;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'kind': kind.value,
    'latestVersion': latestVersion,
    'entry': entry,
    'fileCount': fileCount,
    'totalBytes': totalBytes,
    'sourceSessionId': ?sourceSessionId,
    'projectId': ?projectId,
    'createdAt': createdAt,
    'updatedAt': updatedAt,
  };
}

final class Ok implements ResourceCommandResult, CommandResult {
  const Ok();

  factory Ok.fromJson(Object? json) {
    JsonObject(json, 'Ok');
    return const Ok();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'Ok',
  };
}

final class CommandError implements ResourceReplyData, ProtocolError {
  const CommandError({required this.code, required this.message, this.sessionId});

  factory CommandError.fromJson(Object? json) {
    final o = JsonObject(json, 'CommandError');
    return CommandError(
      code: o.required('code', asString),
      message: o.required('message', asString),
      sessionId: o.optional('sessionId', asString),
    );
  }

  final String code;
  @override
  final String message;
  /// 造成这次拒绝的会话。
  final String? sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CommandError',
    'code': code,
    'message': message,
    'sessionId': ?sessionId,
  };
}

final class ListTodos implements Command {
  const ListTodos({this.cursor});

  factory ListTodos.fromJson(Object? json) {
    final o = JsonObject(json, 'ListTodos');
    return ListTodos(
      cursor: o.optional('cursor', asString),
    );
  }

  final String? cursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListTodos',
    'cursor': ?cursor,
  };
}

final class ImportTodo implements Command {
  const ImportTodo({required this.todo});

  factory ImportTodo.fromJson(Object? json) {
    final o = JsonObject(json, 'ImportTodo');
    return ImportTodo(
      todo: o.required('todo', TodoSummary.fromJson),
    );
  }

  final TodoSummary todo;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ImportTodo',
    'todo': todo.toJson(),
  };
}

final class CreateTodo implements Command {
  const CreateTodo({required this.todoId, required this.title, this.description, this.projectId, this.quadrant, this.dueDate, this.noteId});

  factory CreateTodo.fromJson(Object? json) {
    final o = JsonObject(json, 'CreateTodo');
    return CreateTodo(
      todoId: o.required('todoId', asString),
      title: o.required('title', asString),
      description: o.optional('description', asString),
      projectId: o.optional('projectId', asString),
      quadrant: o.optional('quadrant', TodoQuadrant.fromJson),
      dueDate: o.optional('dueDate', asString),
      noteId: o.optional('noteId', asString),
    );
  }

  final String todoId;
  final String title;
  final String? description;
  final String? projectId;
  final TodoQuadrant? quadrant;
  final String? dueDate;
  final String? noteId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CreateTodo',
    'todoId': todoId,
    'title': title,
    'description': ?description,
    'projectId': ?projectId,
    if (quadrant case final v?) 'quadrant': v.value,
    'dueDate': ?dueDate,
    'noteId': ?noteId,
  };
}

final class DeleteTodo implements Command {
  const DeleteTodo({required this.todoId});

  factory DeleteTodo.fromJson(Object? json) {
    final o = JsonObject(json, 'DeleteTodo');
    return DeleteTodo(
      todoId: o.required('todoId', asString),
    );
  }

  final String todoId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DeleteTodo',
    'todoId': todoId,
  };
}

final class ListNotes implements Command {
  const ListNotes({this.cursor});

  factory ListNotes.fromJson(Object? json) {
    final o = JsonObject(json, 'ListNotes');
    return ListNotes(
      cursor: o.optional('cursor', asString),
    );
  }

  final String? cursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListNotes',
    'cursor': ?cursor,
  };
}

final class FetchNote implements Command {
  const FetchNote({required this.url, this.method});

  factory FetchNote.fromJson(Object? json) {
    final o = JsonObject(json, 'FetchNote');
    return FetchNote(
      url: o.required('url', asString),
      method: o.optional('method', NoteFetchMethod.fromJson),
    );
  }

  final String url;
  final NoteFetchMethod? method;

  @override
  Map<String, Object?> toJson() => {
    'type': 'FetchNote',
    'url': url,
    if (method case final v?) 'method': v.value,
  };
}

enum NoteFetchMethod {
  local('local'),
  firecrawl('firecrawl');

  const NoteFetchMethod(this.value);
  factory NoteFetchMethod.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class SaveNote implements Command {
  const SaveNote({required this.noteId, this.draftId, this.markdown, this.url, this.title, this.projects});

  factory SaveNote.fromJson(Object? json) {
    final o = JsonObject(json, 'SaveNote');
    return SaveNote(
      noteId: o.required('noteId', asString),
      draftId: o.optional('draftId', asString),
      markdown: o.optional('markdown', asString),
      url: o.optional('url', asString),
      title: o.optional('title', asString),
      projects: o.optional('projects', listOf(WorkbenchProject.fromJson)),
    );
  }

  final String noteId;
  final String? draftId;
  final String? markdown;
  final String? url;
  final String? title;
  final List<WorkbenchProject>? projects;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SaveNote',
    'noteId': noteId,
    'draftId': ?draftId,
    'markdown': ?markdown,
    'url': ?url,
    'title': ?title,
    if (projects case final v?) 'projects': [for (final e in v) e.toJson()],
  };
}

final class UpdateNote implements Command {
  const UpdateNote({required this.noteId, this.title, this.markdown, this.projects});

  factory UpdateNote.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateNote');
    return UpdateNote(
      noteId: o.required('noteId', asString),
      title: o.optional('title', asString),
      markdown: o.optional('markdown', asString),
      projects: o.optional('projects', listOf(WorkbenchProject.fromJson)),
    );
  }

  final String noteId;
  final String? title;
  final String? markdown;
  final List<WorkbenchProject>? projects;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateNote',
    'noteId': noteId,
    'title': ?title,
    'markdown': ?markdown,
    if (projects case final v?) 'projects': [for (final e in v) e.toJson()],
  };
}

final class DeleteNote implements Command {
  const DeleteNote({required this.noteId});

  factory DeleteNote.fromJson(Object? json) {
    final o = JsonObject(json, 'DeleteNote');
    return DeleteNote(
      noteId: o.required('noteId', asString),
    );
  }

  final String noteId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DeleteNote',
    'noteId': noteId,
  };
}

final class StopBackgroundTask implements Command {
  const StopBackgroundTask({required this.sessionId, required this.taskId});

  factory StopBackgroundTask.fromJson(Object? json) {
    final o = JsonObject(json, 'StopBackgroundTask');
    return StopBackgroundTask(
      sessionId: o.required('sessionId', asString),
      taskId: o.required('taskId', asString),
    );
  }

  final String sessionId;
  final String taskId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'StopBackgroundTask',
    'sessionId': sessionId,
    'taskId': taskId,
  };
}

final class CancelTurn implements Command {
  const CancelTurn({required this.sessionId, required this.turnId});

  factory CancelTurn.fromJson(Object? json) {
    final o = JsonObject(json, 'CancelTurn');
    return CancelTurn(
      sessionId: o.required('sessionId', asString),
      turnId: o.required('turnId', asString),
    );
  }

  final String sessionId;
  final String turnId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CancelTurn',
    'sessionId': sessionId,
    'turnId': turnId,
  };
}

final class CancelSession implements Command {
  const CancelSession({required this.sessionId});

  factory CancelSession.fromJson(Object? json) {
    final o = JsonObject(json, 'CancelSession');
    return CancelSession(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CancelSession',
    'sessionId': sessionId,
  };
}

final class DecideApproval implements Command {
  const DecideApproval({required this.sessionId, required this.approvalId, required this.decision});

  factory DecideApproval.fromJson(Object? json) {
    final o = JsonObject(json, 'DecideApproval');
    return DecideApproval(
      sessionId: o.required('sessionId', asString),
      approvalId: o.required('approvalId', asString),
      decision: o.required('decision', ApprovalDecision.fromJson),
    );
  }

  final String sessionId;
  final String approvalId;
  final ApprovalDecision decision;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DecideApproval',
    'sessionId': sessionId,
    'approvalId': approvalId,
    'decision': decision.value,
  };
}

enum ApprovalDecision {
  allowOnce('allowOnce'),
  allowSession('allowSession'),
  allowAlways('allowAlways'),
  deny('deny'),
  cancel('cancel');

  const ApprovalDecision(this.value);
  factory ApprovalDecision.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class DecideAgentApproval implements Command {
  const DecideAgentApproval({required this.approvalId, required this.decision, this.reason});

  factory DecideAgentApproval.fromJson(Object? json) {
    final o = JsonObject(json, 'DecideAgentApproval');
    return DecideAgentApproval(
      approvalId: o.required('approvalId', asString),
      decision: o.required('decision', DecideAgentApprovalDecision.fromJson),
      reason: o.optional('reason', asString),
    );
  }

  final String approvalId;
  final DecideAgentApprovalDecision decision;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DecideAgentApproval',
    'approvalId': approvalId,
    'decision': decision.value,
    'reason': ?reason,
  };
}

enum DecideAgentApprovalDecision {
  allowOnce('allowOnce'),
  escalate('escalate');

  const DecideAgentApprovalDecision(this.value);
  factory DecideAgentApprovalDecision.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 仅限 MCP。为当前活跃轮次提交结果，同一轮以最后一次为准。
final class SubmitResult implements Command {
  const SubmitResult({required this.sessionId, required this.outcome, required this.summary, this.openIssues, this.decision});

  factory SubmitResult.fromJson(Object? json) {
    final o = JsonObject(json, 'SubmitResult');
    return SubmitResult(
      sessionId: o.required('sessionId', asString),
      outcome: o.required('outcome', ResultOutcome.fromJson),
      summary: o.required('summary', asString),
      openIssues: o.optional('openIssues', listOf(asString)),
      decision: o.optional('decision', asString),
    );
  }

  final String sessionId;
  final ResultOutcome outcome;
  final String summary;
  final List<String>? openIssues;
  final String? decision;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SubmitResult',
    'sessionId': sessionId,
    'outcome': outcome.value,
    'summary': summary,
    'openIssues': ?openIssues,
    'decision': ?decision,
  };
}

enum ResultOutcome {
  done('done'),
  partial('partial'),
  blocked('blocked');

  const ResultOutcome(this.value);
  factory ResultOutcome.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class AnswerQuestion implements Command {
  const AnswerQuestion({required this.sessionId, required this.questionId, required this.answer});

  factory AnswerQuestion.fromJson(Object? json) {
    final o = JsonObject(json, 'AnswerQuestion');
    return AnswerQuestion(
      sessionId: o.required('sessionId', asString),
      questionId: o.required('questionId', asString),
      answer: o.required('answer', QuestionAnswer.fromJson),
    );
  }

  final String sessionId;
  final String questionId;
  final QuestionAnswer answer;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AnswerQuestion',
    'sessionId': sessionId,
    'questionId': questionId,
    'answer': answer.toJson(),
  };
}

final class QuestionAnswer {
  const QuestionAnswer({required this.selected, required this.text, this.mcpContent});

  factory QuestionAnswer.fromJson(Object? json) {
    final o = JsonObject(json);
    return QuestionAnswer(
      selected: o.required('selected', listOf(asString)),
      text: o.required('text', asString),
      mcpContent: o.optional('mcpContent', mapOf(asJson)),
    );
  }

  final List<String> selected;
  final String text;
  final Map<String, Object?>? mcpContent;

  Map<String, Object?> toJson() => {
    'selected': selected,
    'text': text,
    'mcpContent': ?mcpContent,
  };
}

/// 用户跳过一张普通问题或提问卡，不选择任何选项。
final class SkipQuestion implements Command {
  const SkipQuestion({required this.sessionId, required this.questionId});

  factory SkipQuestion.fromJson(Object? json) {
    final o = JsonObject(json, 'SkipQuestion');
    return SkipQuestion(
      sessionId: o.required('sessionId', asString),
      questionId: o.required('questionId', asString),
    );
  }

  final String sessionId;
  final String questionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SkipQuestion',
    'sessionId': sessionId,
    'questionId': questionId,
  };
}

final class Handoff implements Command {
  const Handoff({required this.sessionId, this.remote, required this.toRuntimeId, this.config});

  factory Handoff.fromJson(Object? json) {
    final o = JsonObject(json, 'Handoff');
    return Handoff(
      sessionId: o.required('sessionId', asString),
      remote: o.optional('remote', RemoteTarget.fromJson),
      toRuntimeId: o.required('toRuntimeId', asString),
      config: o.optional('config', SessionConfig.fromJson),
    );
  }

  final String sessionId;
  final RemoteTarget? remote;
  final String toRuntimeId;
  final SessionConfig? config;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Handoff',
    'sessionId': sessionId,
    if (remote case final v?) 'remote': v.toJson(),
    'toRuntimeId': toRuntimeId,
    if (config case final v?) 'config': v.toJson(),
  };
}

final class PreviewHandoff implements Command {
  const PreviewHandoff({required this.sessionId});

  factory PreviewHandoff.fromJson(Object? json) {
    final o = JsonObject(json, 'PreviewHandoff');
    return PreviewHandoff(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PreviewHandoff',
    'sessionId': sessionId,
  };
}

final class ReadDelegation implements Command {
  const ReadDelegation({required this.delegationId, this.revision, this.cursor, this.query});

  factory ReadDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadDelegation');
    return ReadDelegation(
      delegationId: o.required('delegationId', asString),
      revision: o.optional('revision', asInt),
      cursor: o.optional('cursor', asString),
      query: o.optional('query', asString),
    );
  }

  final String delegationId;
  final int? revision;
  final String? cursor;
  final String? query;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadDelegation',
    'delegationId': delegationId,
    'revision': ?revision,
    'cursor': ?cursor,
    'query': ?query,
  };
}

final class ReadHistory implements Command {
  const ReadHistory({required this.sessionId, this.cursor});

  factory ReadHistory.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadHistory');
    return ReadHistory(
      sessionId: o.required('sessionId', asString),
      cursor: o.optional('cursor', asString),
    );
  }

  final String sessionId;
  final String? cursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadHistory',
    'sessionId': sessionId,
    'cursor': ?cursor,
  };
}

final class Subscribe implements Command {
  const Subscribe({required this.sessionId, required this.cursor});

  factory Subscribe.fromJson(Object? json) {
    final o = JsonObject(json, 'Subscribe');
    return Subscribe(
      sessionId: o.required('sessionId', asString),
      cursor: o.required('cursor', asInt),
    );
  }

  final String sessionId;
  final int cursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Subscribe',
    'sessionId': sessionId,
    'cursor': cursor,
  };
}

final class Unsubscribe implements Command {
  const Unsubscribe({required this.streamId});

  factory Unsubscribe.fromJson(Object? json) {
    final o = JsonObject(json, 'Unsubscribe');
    return Unsubscribe(
      streamId: o.required('streamId', asString),
    );
  }

  final String streamId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Unsubscribe',
    'streamId': streamId,
  };
}

final class GetSnapshot implements Command {
  const GetSnapshot({required this.sessionId, this.limit, this.before});

  factory GetSnapshot.fromJson(Object? json) {
    final o = JsonObject(json, 'GetSnapshot');
    return GetSnapshot(
      sessionId: o.required('sessionId', asString),
      limit: o.optional('limit', asInt),
      before: o.optional('before', asString),
    );
  }

  final String sessionId;
  /// 只取最近这么多条，协商 snapshotPaging 后才能传。省略时返回整份快照。
  final int? limit;
  /// 上一次结果里的 before，取它之前的一页。
  final String? before;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetSnapshot',
    'sessionId': sessionId,
    'limit': ?limit,
    'before': ?before,
  };
}

final class Delegate implements Command {
  const Delegate({this.sourceProjectId, required this.sessionId, required this.delegationId, required this.targetRuntimeId, required this.canDelegate, this.worktree, this.targetDeviceId, this.projectId, required this.task, this.config, this.notification, this.targetPeerId, this.base, this.group, this.partnerId, this.fetch});

  factory Delegate.fromJson(Object? json) {
    final o = JsonObject(json, 'Delegate');
    return Delegate(
      sourceProjectId: o.optional('sourceProjectId', asString),
      sessionId: o.required('sessionId', asString),
      delegationId: o.required('delegationId', asString),
      targetRuntimeId: o.required('targetRuntimeId', asString),
      canDelegate: o.required('canDelegate', asBool),
      worktree: o.optional('worktree', asBool),
      targetDeviceId: o.optional('targetDeviceId', asString),
      projectId: o.optional('projectId', asString),
      task: o.required('task', asString),
      config: o.optional('config', SessionConfig.fromJson),
      notification: o.optional('notification', DelegationNotification.fromJson),
      targetPeerId: o.optional('targetPeerId', asString),
      base: o.optional('base', DelegationBase.fromJson),
      group: o.optional('group', asString),
      partnerId: o.optional('partnerId', asString),
      fetch: o.optional('fetch', asBool),
    );
  }

  final String? sourceProjectId;
  final String sessionId;
  final String delegationId;
  final String targetRuntimeId;
  final bool canDelegate;
  final bool? worktree;
  final String? targetDeviceId;
  final String? projectId;
  final String task;
  final SessionConfig? config;
  final DelegationNotification? notification;
  final String? targetPeerId;
  final DelegationBase? base;
  /// 对话分组的名字。同一范围里有同名分组就加入，没有就新建。
  final String? group;
  /// 派给这个搭档。targetRuntimeId 须是它的 Agent，config 只填要临时替换的项。
  final String? partnerId;
  final bool? fetch;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Delegate',
    'sourceProjectId': ?sourceProjectId,
    'sessionId': sessionId,
    'delegationId': delegationId,
    'targetRuntimeId': targetRuntimeId,
    'canDelegate': canDelegate,
    'worktree': ?worktree,
    'targetDeviceId': ?targetDeviceId,
    'projectId': ?projectId,
    'task': task,
    if (config case final v?) 'config': v.toJson(),
    if (notification case final v?) 'notification': v.value,
    'targetPeerId': ?targetPeerId,
    if (base case final v?) 'base': v.toJson(),
    'group': ?group,
    'partnerId': ?partnerId,
    'fetch': ?fetch,
  };
}

enum DelegationNotification {
  afterTurn('after_turn'),
  steer('steer'),
  none('none');

  const DelegationNotification(this.value);
  factory DelegationNotification.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

sealed class DelegationBase {
  factory DelegationBase.fromJson(Object? json) => switch (tagOf(json)) {
    'Branch' => Branch.fromJson(json),
    'Commit' => Commit.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get value;
  String? get resolvedCommit;
  Map<String, Object?> toJson();
}

final class Branch implements DelegationBase {
  const Branch({required this.value, this.resolvedCommit});

  factory Branch.fromJson(Object? json) {
    final o = JsonObject(json, 'Branch');
    return Branch(
      value: o.required('value', asString),
      resolvedCommit: o.optional('resolvedCommit', asString),
    );
  }

  @override
  final String value;
  @override
  final String? resolvedCommit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Branch',
    'value': value,
    'resolvedCommit': ?resolvedCommit,
  };
}

final class Commit implements DelegationBase {
  const Commit({required this.value, this.resolvedCommit});

  factory Commit.fromJson(Object? json) {
    final o = JsonObject(json, 'Commit');
    return Commit(
      value: o.required('value', asString),
      resolvedCommit: o.optional('resolvedCommit', asString),
    );
  }

  @override
  final String value;
  @override
  final String? resolvedCommit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Commit',
    'value': value,
    'resolvedCommit': ?resolvedCommit,
  };
}

final class DecideDelegation implements Command {
  const DecideDelegation({required this.sessionId, required this.delegationId, required this.decision});

  factory DecideDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'DecideDelegation');
    return DecideDelegation(
      sessionId: o.required('sessionId', asString),
      delegationId: o.required('delegationId', asString),
      decision: o.required('decision', DelegationDecision.fromJson),
    );
  }

  final String sessionId;
  final String delegationId;
  final DelegationDecision decision;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DecideDelegation',
    'sessionId': sessionId,
    'delegationId': delegationId,
    'decision': decision.value,
  };
}

enum DelegationDecision {
  allowOnce('allowOnce'),
  allowSession('allowSession'),
  deny('deny');

  const DelegationDecision(this.value);
  factory DelegationDecision.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class CancelDelegation implements Command {
  const CancelDelegation({required this.sessionId, required this.delegationId});

  factory CancelDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'CancelDelegation');
    return CancelDelegation(
      sessionId: o.required('sessionId', asString),
      delegationId: o.required('delegationId', asString),
    );
  }

  final String sessionId;
  final String delegationId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CancelDelegation',
    'sessionId': sessionId,
    'delegationId': delegationId,
  };
}

final class GetDelegationTree implements Command {
  const GetDelegationTree({required this.sessionId});

  factory GetDelegationTree.fromJson(Object? json) {
    final o = JsonObject(json, 'GetDelegationTree');
    return GetDelegationTree(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetDelegationTree',
    'sessionId': sessionId,
  };
}

final class SetDelegationTools implements Command {
  const SetDelegationTools({required this.sessionId, required this.enabled});

  factory SetDelegationTools.fromJson(Object? json) {
    final o = JsonObject(json, 'SetDelegationTools');
    return SetDelegationTools(
      sessionId: o.required('sessionId', asString),
      enabled: o.required('enabled', asBool),
    );
  }

  final String sessionId;
  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetDelegationTools',
    'sessionId': sessionId,
    'enabled': enabled,
  };
}

final class GetGlobalDelegationTools implements Command {
  const GetGlobalDelegationTools();

  factory GetGlobalDelegationTools.fromJson(Object? json) {
    JsonObject(json, 'GetGlobalDelegationTools');
    return const GetGlobalDelegationTools();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetGlobalDelegationTools',
  };
}

final class SetGlobalDelegationTools implements Command {
  const SetGlobalDelegationTools({required this.enabled, this.requireApproval});

  factory SetGlobalDelegationTools.fromJson(Object? json) {
    final o = JsonObject(json, 'SetGlobalDelegationTools');
    return SetGlobalDelegationTools(
      enabled: o.required('enabled', asBool),
      requireApproval: o.optional('requireApproval', asBool),
    );
  }

  final bool enabled;
  /// 协作需要审批。省略时保持不变。
  final bool? requireApproval;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetGlobalDelegationTools',
    'enabled': enabled,
    'requireApproval': ?requireApproval,
  };
}

final class GetAgentApproval implements Command {
  const GetAgentApproval();

  factory GetAgentApproval.fromJson(Object? json) {
    JsonObject(json, 'GetAgentApproval');
    return const GetAgentApproval();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetAgentApproval',
  };
}

final class SetAgentApproval implements Command {
  const SetAgentApproval({required this.sessions, required this.superAgent});

  factory SetAgentApproval.fromJson(Object? json) {
    final o = JsonObject(json, 'SetAgentApproval');
    return SetAgentApproval(
      sessions: o.required('sessions', asBool),
      superAgent: o.required('superAgent', asBool),
    );
  }

  final bool sessions;
  final bool superAgent;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetAgentApproval',
    'sessions': sessions,
    'superAgent': superAgent,
  };
}

final class SetSuperAgentSettings implements Command {
  const SetSuperAgentSettings({required this.sessionId, this.agentApproval, this.roleInstructions, this.avatar});

  factory SetSuperAgentSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'SetSuperAgentSettings');
    return SetSuperAgentSettings(
      sessionId: o.required('sessionId', asString),
      agentApproval: o.optional('agentApproval', nullable(asBool)),
      roleInstructions: o.optional('roleInstructions', nullable(asString)),
      avatar: o.optional('avatar', nullable(AvatarUpdate.fromJson)),
    );
  }

  final String sessionId;
  final Nullable<bool>? agentApproval;
  final Nullable<String>? roleInstructions;
  final Nullable<AvatarUpdate>? avatar;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetSuperAgentSettings',
    'sessionId': sessionId,
    if (agentApproval case final v?) 'agentApproval': v.value,
    if (roleInstructions case final v?) 'roleInstructions': v.value,
    if (avatar case final v?) 'avatar': switch (v.value) { final v? => v.toJson(), _ => null },
  };
}

sealed class AvatarUpdate {
  factory AvatarUpdate.fromJson(Object? json) => switch (tagOf(json)) {
    'builtin' => BuiltinIcon.fromJson(json),
    'image' => AvatarUpload.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

/// 读取 Super Agent 当前上传的头像。
final class ReadAvatar implements Command {
  const ReadAvatar({required this.sessionId});

  factory ReadAvatar.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadAvatar');
    return ReadAvatar(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadAvatar',
    'sessionId': sessionId,
  };
}

/// 读取项目当前上传的头像。
final class ReadProjectAvatar implements Command {
  const ReadProjectAvatar({required this.projectId});

  factory ReadProjectAvatar.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadProjectAvatar');
    return ReadProjectAvatar(
      projectId: o.required('projectId', asString),
    );
  }

  final String projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadProjectAvatar',
    'projectId': projectId,
  };
}

final class GetAssistSettings implements Command {
  const GetAssistSettings();

  factory GetAssistSettings.fromJson(Object? json) {
    JsonObject(json, 'GetAssistSettings');
    return const GetAssistSettings();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetAssistSettings',
  };
}

final class SetAssistSettings implements Command {
  const SetAssistSettings({this.title, this.suggestion});

  factory SetAssistSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'SetAssistSettings');
    return SetAssistSettings(
      title: o.optional('title', AssistModel.fromJson),
      suggestion: o.optional('suggestion', AssistModel.fromJson),
    );
  }

  final AssistModel? title;
  final AssistModel? suggestion;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetAssistSettings',
    if (title case final v?) 'title': v.toJson(),
    if (suggestion case final v?) 'suggestion': v.toJson(),
  };
}

final class AssistModel {
  const AssistModel({required this.mode, this.runtimeId, this.model});

  factory AssistModel.fromJson(Object? json) {
    final o = JsonObject(json);
    return AssistModel(
      mode: o.required('mode', AssistModelMode.fromJson),
      runtimeId: o.optional('runtimeId', asString),
      model: o.optional('model', asString),
    );
  }

  final AssistModelMode mode;
  final String? runtimeId;
  final String? model;

  Map<String, Object?> toJson() => {
    'mode': mode.value,
    'runtimeId': ?runtimeId,
    'model': ?model,
  };
}

enum AssistModelMode {
  auto('auto'),
  model('model'),
  off('off');

  const AssistModelMode(this.value);
  factory AssistModelMode.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 从新到旧列出模型请求。since 含本刻，until 不含。
final class ListUsageRequests implements Command {
  const ListUsageRequests({this.overview, this.sessionId, this.since, this.until, this.cursor, this.limit});

  factory ListUsageRequests.fromJson(Object? json) {
    final o = JsonObject(json, 'ListUsageRequests');
    return ListUsageRequests(
      overview: o.optional('overview', asBool),
      sessionId: o.optional('sessionId', asString),
      since: o.optional('since', asInt),
      until: o.optional('until', asInt),
      cursor: o.optional('cursor', asString),
      limit: o.optional('limit', asInt),
    );
  }

  /// 单会话汇总及最近最多 12 次主线测速。需 sessionId，不带时间范围和游标。
  final bool? overview;
  final String? sessionId;
  final int? since;
  final int? until;
  final String? cursor;
  final int? limit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListUsageRequests',
    'overview': ?overview,
    'sessionId': ?sessionId,
    'since': ?since,
    'until': ?until,
    'cursor': ?cursor,
    'limit': ?limit,
  };
}

/// 合计模型请求。省略 groupBy 时只返回一组。
final class SummarizeUsage implements Command {
  const SummarizeUsage({this.sessionId, this.since, this.until, this.groupBy});

  factory SummarizeUsage.fromJson(Object? json) {
    final o = JsonObject(json, 'SummarizeUsage');
    return SummarizeUsage(
      sessionId: o.optional('sessionId', asString),
      since: o.optional('since', asInt),
      until: o.optional('until', asInt),
      groupBy: o.optional('groupBy', SummarizeUsageGroupBy.fromJson),
    );
  }

  final String? sessionId;
  final int? since;
  final int? until;
  final SummarizeUsageGroupBy? groupBy;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SummarizeUsage',
    'sessionId': ?sessionId,
    'since': ?since,
    'until': ?until,
    if (groupBy case final v?) 'groupBy': v.value,
  };
}

enum SummarizeUsageGroupBy {
  session('session'),
  runtime('runtime'),
  model('model');

  const SummarizeUsageGroupBy(this.value);
  factory SummarizeUsageGroupBy.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 仅限 Super Agent 会话。换成同一 Runtime 的新原生会话，带上 Tenon 整理的内容。
final class RefreshContext implements Command {
  const RefreshContext({required this.sessionId});

  factory RefreshContext.fromJson(Object? json) {
    final o = JsonObject(json, 'RefreshContext');
    return RefreshContext(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RefreshContext',
    'sessionId': sessionId,
  };
}

final class GetContextStatus implements Command {
  const GetContextStatus({required this.sessionId});

  factory GetContextStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'GetContextStatus');
    return GetContextStatus(
      sessionId: o.required('sessionId', asString),
    );
  }

  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetContextStatus',
    'sessionId': sessionId,
  };
}

final class GetContextSettings implements Command {
  const GetContextSettings();

  factory GetContextSettings.fromJson(Object? json) {
    JsonObject(json, 'GetContextSettings');
    return const GetContextSettings();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetContextSettings',
  };
}

final class SetContextSettings implements Command {
  const SetContextSettings({required this.autoRefreshPercent});

  factory SetContextSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'SetContextSettings');
    return SetContextSettings(
      autoRefreshPercent: o.required('autoRefreshPercent', asInt),
    );
  }

  final int autoRefreshPercent;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetContextSettings',
    'autoRefreshPercent': autoRefreshPercent,
  };
}

final class GetInstructionSettings implements Command {
  const GetInstructionSettings();

  factory GetInstructionSettings.fromJson(Object? json) {
    JsonObject(json, 'GetInstructionSettings');
    return const GetInstructionSettings();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetInstructionSettings',
  };
}

final class SetInstructionSettings implements Command {
  const SetInstructionSettings({this.base, this.questionCards});

  factory SetInstructionSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'SetInstructionSettings');
    return SetInstructionSettings(
      base: o.optional('base', asBool),
      questionCards: o.optional('questionCards', asBool),
    );
  }

  final bool? base;
  final bool? questionCards;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetInstructionSettings',
    'base': ?base,
    'questionCards': ?questionCards,
  };
}

final class GetProxySettings implements Command {
  const GetProxySettings();

  factory GetProxySettings.fromJson(Object? json) {
    JsonObject(json, 'GetProxySettings');
    return const GetProxySettings();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetProxySettings',
  };
}

final class SetProxySettings implements Command {
  const SetProxySettings({required this.system});

  factory SetProxySettings.fromJson(Object? json) {
    final o = JsonObject(json, 'SetProxySettings');
    return SetProxySettings(
      system: o.required('system', asBool),
    );
  }

  final bool system;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetProxySettings',
    'system': system,
  };
}

final class ListPartners implements Command {
  const ListPartners();

  factory ListPartners.fromJson(Object? json) {
    JsonObject(json, 'ListPartners');
    return const ListPartners();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListPartners',
  };
}

/// ID 由客户端生成，已存在时整体替换。
final class SavePartner implements Command {
  const SavePartner({required this.partner});

  factory SavePartner.fromJson(Object? json) {
    final o = JsonObject(json, 'SavePartner');
    return SavePartner(
      partner: o.required('partner', Partner.fromJson),
    );
  }

  final Partner partner;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SavePartner',
    'partner': partner.toJson(),
  };
}

/// 用户在某个 Agent 上预设的分工，由 daemon 保存，供派活使用。
final class Partner {
  const Partner({required this.id, required this.name, required this.runtimeId, required this.config, this.description, this.instructions});

  factory Partner.fromJson(Object? json) {
    final o = JsonObject(json);
    return Partner(
      id: o.required('id', asString),
      name: o.required('name', asString),
      runtimeId: o.required('runtimeId', asString),
      config: o.required('config', SessionConfig.fromJson),
      description: o.optional('description', asString),
      instructions: o.optional('instructions', asString),
    );
  }

  final String id;
  final String name;
  final String runtimeId;
  final SessionConfig config;
  /// 适合做什么，供其他 Agent 选用时参考。
  final String? description;
  final String? instructions;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'runtimeId': runtimeId,
    'config': config.toJson(),
    'description': ?description,
    'instructions': ?instructions,
  };
}

final class RemovePartner implements Command {
  const RemovePartner({required this.partnerId});

  factory RemovePartner.fromJson(Object? json) {
    final o = JsonObject(json, 'RemovePartner');
    return RemovePartner(
      partnerId: o.required('partnerId', asString),
    );
  }

  final String partnerId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemovePartner',
    'partnerId': partnerId,
  };
}

final class SuggestInput implements Command {
  const SuggestInput({required this.sessionId, required this.turnId});

  factory SuggestInput.fromJson(Object? json) {
    final o = JsonObject(json, 'SuggestInput');
    return SuggestInput(
      sessionId: o.required('sessionId', asString),
      turnId: o.required('turnId', asString),
    );
  }

  final String sessionId;
  final String turnId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SuggestInput',
    'sessionId': sessionId,
    'turnId': turnId,
  };
}

final class ListCommands implements Command {
  const ListCommands({this.projectId, this.sessionId, this.remote, this.runtimeId});

  factory ListCommands.fromJson(Object? json) {
    final o = JsonObject(json, 'ListCommands');
    return ListCommands(
      projectId: o.optional('projectId', asString),
      sessionId: o.optional('sessionId', asString),
      remote: o.optional('remote', RemoteTarget.fromJson),
      runtimeId: o.optional('runtimeId', asString),
    );
  }

  final String? projectId;
  final String? sessionId;
  final RemoteTarget? remote;
  final String? runtimeId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListCommands',
    'projectId': ?projectId,
    'sessionId': ?sessionId,
    if (remote case final v?) 'remote': v.toJson(),
    'runtimeId': ?runtimeId,
  };
}

final class GetSessionInjections implements Command {
  const GetSessionInjections({this.includeContext, required this.sessionId});

  factory GetSessionInjections.fromJson(Object? json) {
    final o = JsonObject(json, 'GetSessionInjections');
    return GetSessionInjections(
      includeContext: o.optional('includeContext', asBool),
      sessionId: o.required('sessionId', asString),
    );
  }

  /// 桌面展开时按需附带当前 Agent 的分类明细或可加载的定义。
  final bool? includeContext;
  final String sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetSessionInjections',
    'includeContext': ?includeContext,
    'sessionId': sessionId,
  };
}

final class GetPeerIdentity implements Command {
  const GetPeerIdentity();

  factory GetPeerIdentity.fromJson(Object? json) {
    JsonObject(json, 'GetPeerIdentity');
    return const GetPeerIdentity();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetPeerIdentity',
  };
}

final class PairPeer implements Command {
  const PairPeer({required this.link});

  factory PairPeer.fromJson(Object? json) {
    final o = JsonObject(json, 'PairPeer');
    return PairPeer(
      link: o.required('link', asString),
    );
  }

  final String link;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PairPeer',
    'link': link,
  };
}

/// 登记对方的地址和 relay，整体替换已保存的内容。至少有一个地址或 relay。没有协商 peerRelay 时不能带 relay，也不能没有地址。
final class RegisterPeerTarget implements Command {
  const RegisterPeerTarget({required this.peerId, required this.deviceId, required this.name, required this.addresses, this.relay, required this.pairedClientId});

  factory RegisterPeerTarget.fromJson(Object? json) {
    final o = JsonObject(json, 'RegisterPeerTarget');
    return RegisterPeerTarget(
      peerId: o.required('peerId', asString),
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
      addresses: o.required('addresses', listOf(asString)),
      relay: o.optional('relay', HostRelay.fromJson),
      pairedClientId: o.required('pairedClientId', asString),
    );
  }

  final String peerId;
  final String deviceId;
  final String name;
  final List<String> addresses;
  final HostRelay? relay;
  final String pairedClientId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RegisterPeerTarget',
    'peerId': peerId,
    'deviceId': deviceId,
    'name': name,
    'addresses': addresses,
    if (relay case final v?) 'relay': v.toJson(),
    'pairedClientId': pairedClientId,
  };
}

/// url 和 routeId 与配对链接的 relay 和 route 含义相同。stunAddress 是 relay 的公网 IPv4，供两端做 STUN，省略时用 relay 主机名。routeId 不写进日志。
final class HostRelay {
  const HostRelay({required this.url, required this.routeId, this.stunAddress});

  factory HostRelay.fromJson(Object? json) {
    final o = JsonObject(json);
    return HostRelay(
      url: o.required('url', asString),
      routeId: o.required('routeId', asString),
      stunAddress: o.optional('stunAddress', asString),
    );
  }

  final String url;
  final String routeId;
  final String? stunAddress;

  Map<String, Object?> toJson() => {
    'url': url,
    'routeId': routeId,
    'stunAddress': ?stunAddress,
  };
}

final class ListPeers implements Command {
  const ListPeers({this.subscribe});

  factory ListPeers.fromJson(Object? json) {
    final o = JsonObject(json, 'ListPeers');
    return ListPeers(
      subscribe: o.optional('subscribe', asBool),
    );
  }

  final bool? subscribe;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListPeers',
    'subscribe': ?subscribe,
  };
}

final class SetPeerEnabled implements Command {
  const SetPeerEnabled({required this.peerId, required this.enabled});

  factory SetPeerEnabled.fromJson(Object? json) {
    final o = JsonObject(json, 'SetPeerEnabled');
    return SetPeerEnabled(
      peerId: o.required('peerId', asString),
      enabled: o.required('enabled', asBool),
    );
  }

  final String peerId;
  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetPeerEnabled',
    'peerId': peerId,
    'enabled': enabled,
  };
}

final class GetPeerGrant implements Command {
  const GetPeerGrant({required this.peerId});

  factory GetPeerGrant.fromJson(Object? json) {
    final o = JsonObject(json, 'GetPeerGrant');
    return GetPeerGrant(
      peerId: o.required('peerId', asString),
    );
  }

  final String peerId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetPeerGrant',
    'peerId': peerId,
  };
}

final class SetPeerGrant implements Command {
  const SetPeerGrant({required this.peerId, this.enabled, this.access, this.projectOverrides});

  factory SetPeerGrant.fromJson(Object? json) {
    final o = JsonObject(json, 'SetPeerGrant');
    return SetPeerGrant(
      peerId: o.required('peerId', asString),
      enabled: o.optional('enabled', asBool),
      access: o.optional('access', PeerAccess.fromJson),
      projectOverrides: o.optional('projectOverrides', strictListOf(ProjectGrant.fromJson)),
    );
  }

  final String peerId;
  final bool? enabled;
  final PeerAccess? access;
  /// 只为旧客户端保留。调低授权会被拒绝，改用 enabled 关闭。
  final List<ProjectGrant>? projectOverrides;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetPeerGrant',
    'peerId': peerId,
    'enabled': ?enabled,
    if (access case final v?) 'access': v.value,
    if (projectOverrides case final v?) 'projectOverrides': [for (final e in v) e.toJson()],
  };
}

/// 授权只有开关，新版恒为 full。其余两档只会来自旧版 daemon。
enum PeerAccess {
  readOnly('read-only'),
  collaborate('collaborate'),
  full('full');

  const PeerAccess(this.value);
  factory PeerAccess.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ProjectGrant {
  const ProjectGrant({required this.projectId, required this.access});

  factory ProjectGrant.fromJson(Object? json) {
    final o = JsonObject(json);
    return ProjectGrant(
      projectId: o.required('projectId', asString),
      access: o.required('access', PeerAccess.fromJson),
    );
  }

  final String projectId;
  final PeerAccess access;

  Map<String, Object?> toJson() => {
    'projectId': projectId,
    'access': access.value,
  };
}

final class ForgetPeer implements Command {
  const ForgetPeer({required this.peerId});

  factory ForgetPeer.fromJson(Object? json) {
    final o = JsonObject(json, 'ForgetPeer');
    return ForgetPeer(
      peerId: o.required('peerId', asString),
    );
  }

  final String peerId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ForgetPeer',
    'peerId': peerId,
  };
}

final class ListDelegationTargets implements Command {
  const ListDelegationTargets({this.sourceProjectId, required this.sessionId, this.peerId, this.projectId});

  factory ListDelegationTargets.fromJson(Object? json) {
    final o = JsonObject(json, 'ListDelegationTargets');
    return ListDelegationTargets(
      sourceProjectId: o.optional('sourceProjectId', asString),
      sessionId: o.required('sessionId', asString),
      peerId: o.optional('peerId', asString),
      projectId: o.optional('projectId', asString),
    );
  }

  final String? sourceProjectId;
  final String sessionId;
  final String? peerId;
  /// peerId 指定的电脑上的项目。
  final String? projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListDelegationTargets',
    'sourceProjectId': ?sourceProjectId,
    'sessionId': sessionId,
    'peerId': ?peerId,
    'projectId': ?projectId,
  };
}

final class ListRemoteProjects implements Command {
  const ListRemoteProjects({this.sessionId});

  factory ListRemoteProjects.fromJson(Object? json) {
    final o = JsonObject(json, 'ListRemoteProjects');
    return ListRemoteProjects(
      sessionId: o.optional('sessionId', asString),
    );
  }

  /// 同时列出这个 Super Agent 已选但当前不可用的项目。
  final String? sessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListRemoteProjects',
    'sessionId': ?sessionId,
  };
}

final class ListPeerProjects implements Command {
  const ListPeerProjects();

  factory ListPeerProjects.fromJson(Object? json) {
    JsonObject(json, 'ListPeerProjects');
    return const ListPeerProjects();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListPeerProjects',
  };
}

final class ListPeerSessions implements Command {
  const ListPeerSessions({this.peerId, required this.projectId});

  factory ListPeerSessions.fromJson(Object? json) {
    final o = JsonObject(json, 'ListPeerSessions');
    return ListPeerSessions(
      peerId: o.optional('peerId', asString),
      projectId: o.required('projectId', asString),
    );
  }

  final String? peerId;
  final String projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListPeerSessions',
    'peerId': ?peerId,
    'projectId': projectId,
  };
}

final class ReadPeerSession implements Command {
  const ReadPeerSession({required this.sessionId, this.projectIds, this.cursor});

  factory ReadPeerSession.fromJson(Object? json) {
    final o = JsonObject(json, 'ReadPeerSession');
    return ReadPeerSession(
      sessionId: o.required('sessionId', asString),
      projectIds: o.optional('projectIds', listOf(asString)),
      cursor: o.optional('cursor', asString),
    );
  }

  final String sessionId;
  /// 会话须属于其中一个项目。用户明确引用的会话省略此项。
  final List<String>? projectIds;
  final String? cursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ReadPeerSession',
    'sessionId': sessionId,
    'projectIds': ?projectIds,
    'cursor': ?cursor,
  };
}

/// A 的 daemon 向 B 查询分组，用来判断新任务能进哪个对话分组。
final class ListPeerGroups implements Command {
  const ListPeerGroups();

  factory ListPeerGroups.fromJson(Object? json) {
    JsonObject(json, 'ListPeerGroups');
    return const ListPeerGroups();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListPeerGroups',
  };
}

final class BindDelegationPeer implements Command {
  const BindDelegationPeer({required this.daemonPublicKey, required this.deviceId, required this.name});

  factory BindDelegationPeer.fromJson(Object? json) {
    final o = JsonObject(json, 'BindDelegationPeer');
    return BindDelegationPeer(
      daemonPublicKey: o.required('daemonPublicKey', asString),
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
    );
  }

  final String daemonPublicKey;
  final String deviceId;
  final String name;

  @override
  Map<String, Object?> toJson() => {
    'type': 'BindDelegationPeer',
    'daemonPublicKey': daemonPublicKey,
    'deviceId': deviceId,
    'name': name,
  };
}

final class ResolveDelegationTarget implements Command {
  const ResolveDelegationTarget({this.targetRuntimeId, this.projectId, this.repositoryKey, this.base, this.head, this.fetch});

  factory ResolveDelegationTarget.fromJson(Object? json) {
    final o = JsonObject(json, 'ResolveDelegationTarget');
    return ResolveDelegationTarget(
      targetRuntimeId: o.optional('targetRuntimeId', asString),
      projectId: o.optional('projectId', asString),
      repositoryKey: o.optional('repositoryKey', asString),
      base: o.optional('base', DelegationBase.fromJson),
      head: o.optional('head', asBool),
      fetch: o.optional('fetch', asBool),
    );
  }

  final String? targetRuntimeId;
  final String? projectId;
  final String? repositoryKey;
  final DelegationBase? base;
  /// 用 projectId 指定的项目当前的 HEAD 作为基线，不能同时给出 base。
  final bool? head;
  final bool? fetch;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResolveDelegationTarget',
    'targetRuntimeId': ?targetRuntimeId,
    'projectId': ?projectId,
    'repositoryKey': ?repositoryKey,
    if (base case final v?) 'base': v.toJson(),
    'head': ?head,
    'fetch': ?fetch,
  };
}

final class AcceptRemoteDelegation implements Command {
  const AcceptRemoteDelegation({required this.key, required this.targetRuntimeId, required this.projectId, required this.base, this.fetch, required this.task, this.config, required this.notification, required this.canDelegate, this.submitResult, this.group, required this.parentContext});

  factory AcceptRemoteDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'AcceptRemoteDelegation');
    return AcceptRemoteDelegation(
      key: o.required('key', RemoteDelegationKey.fromJson),
      targetRuntimeId: o.required('targetRuntimeId', asString),
      projectId: o.required('projectId', asString),
      base: o.required('base', DelegationBase.fromJson),
      fetch: o.optional('fetch', asBool),
      task: o.required('task', asString),
      config: o.optional('config', SessionConfig.fromJson),
      notification: o.required('notification', DelegationNotification.fromJson),
      canDelegate: o.required('canDelegate', asBool),
      submitResult: o.optional('submitResult', asBool),
      group: o.optional('group', Group.fromJson),
      parentContext: o.required('parentContext', ParentContext.fromJson),
    );
  }

  final RemoteDelegationKey key;
  final String targetRuntimeId;
  final String projectId;
  final DelegationBase base;
  final bool? fetch;
  final String task;
  final SessionConfig? config;
  final DelegationNotification notification;
  final bool canDelegate;
  final bool? submitResult;
  final Group? group;
  final ParentContext parentContext;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AcceptRemoteDelegation',
    'key': key.toJson(),
    'targetRuntimeId': targetRuntimeId,
    'projectId': projectId,
    'base': base.toJson(),
    'fetch': ?fetch,
    'task': task,
    if (config case final v?) 'config': v.toJson(),
    'notification': notification.value,
    'canDelegate': canDelegate,
    'submitResult': ?submitResult,
    if (group case final v?) 'group': v.toJson(),
    'parentContext': parentContext.toJson(),
  };
}

final class RemoteDelegationKey {
  const RemoteDelegationKey({required this.parentSessionId, required this.delegationId});

  factory RemoteDelegationKey.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteDelegationKey(
      parentSessionId: o.required('parentSessionId', asString),
      delegationId: o.required('delegationId', asString),
    );
  }

  final String parentSessionId;
  final String delegationId;

  Map<String, Object?> toJson() => {
    'parentSessionId': parentSessionId,
    'delegationId': delegationId,
  };
}

final class ParentContext {
  const ParentContext({required this.rootDeviceId, required this.rootSessionId, required this.path, required this.permissionMode, this.authorizedMode, required this.unattended, required this.canSteer});

  factory ParentContext.fromJson(Object? json) {
    final o = JsonObject(json);
    return ParentContext(
      rootDeviceId: o.required('rootDeviceId', asString),
      rootSessionId: o.required('rootSessionId', asString),
      path: o.required('path', listOf(SessionRef.fromJson)),
      permissionMode: o.required('permissionMode', DelegationPermissionMode.fromJson),
      authorizedMode: o.optional('authorizedMode', DelegationPermissionMode.fromJson),
      unattended: o.required('unattended', asBool),
      canSteer: o.required('canSteer', asBool),
    );
  }

  final String rootDeviceId;
  final String rootSessionId;
  final List<SessionRef> path;
  final DelegationPermissionMode permissionMode;
  final DelegationPermissionMode? authorizedMode;
  final bool unattended;
  final bool canSteer;

  Map<String, Object?> toJson() => {
    'rootDeviceId': rootDeviceId,
    'rootSessionId': rootSessionId,
    'path': [for (final e in path) e.toJson()],
    'permissionMode': permissionMode.value,
    if (authorizedMode case final v?) 'authorizedMode': v.value,
    'unattended': unattended,
    'canSteer': canSteer,
  };
}

final class SessionRef {
  const SessionRef({required this.deviceId, required this.sessionId});

  factory SessionRef.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionRef(
      deviceId: o.required('deviceId', asString),
      sessionId: o.required('sessionId', asString),
    );
  }

  final String deviceId;
  final String sessionId;

  Map<String, Object?> toJson() => {
    'deviceId': deviceId,
    'sessionId': sessionId,
  };
}

enum DelegationPermissionMode {
  approvalRequired('approval-required'),
  autoAcceptEdits('auto-accept-edits'),
  auto('auto'),
  fullAccess('full-access'),
  runtimeDefault('runtime-default');

  const DelegationPermissionMode(this.value);
  factory DelegationPermissionMode.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class WatchRemoteDelegation implements Command {
  const WatchRemoteDelegation({required this.key, required this.afterRevision, this.afterChangeSeq});

  factory WatchRemoteDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'WatchRemoteDelegation');
    return WatchRemoteDelegation(
      key: o.required('key', RemoteDelegationKey.fromJson),
      afterRevision: o.required('afterRevision', asInt),
      afterChangeSeq: o.optional('afterChangeSeq', asInt),
    );
  }

  final RemoteDelegationKey key;
  final int afterRevision;
  final int? afterChangeSeq;

  @override
  Map<String, Object?> toJson() => {
    'type': 'WatchRemoteDelegation',
    'key': key.toJson(),
    'afterRevision': afterRevision,
    'afterChangeSeq': ?afterChangeSeq,
  };
}

final class GetRemoteDelegation implements Command {
  const GetRemoteDelegation({required this.key, required this.afterRevision});

  factory GetRemoteDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'GetRemoteDelegation');
    return GetRemoteDelegation(
      key: o.required('key', RemoteDelegationKey.fromJson),
      afterRevision: o.required('afterRevision', asInt),
    );
  }

  final RemoteDelegationKey key;
  final int afterRevision;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetRemoteDelegation',
    'key': key.toJson(),
    'afterRevision': afterRevision,
  };
}

final class AckRemoteReceipt implements Command {
  const AckRemoteReceipt({required this.key, required this.revision, required this.turnId});

  factory AckRemoteReceipt.fromJson(Object? json) {
    final o = JsonObject(json, 'AckRemoteReceipt');
    return AckRemoteReceipt(
      key: o.required('key', RemoteDelegationKey.fromJson),
      revision: o.required('revision', asInt),
      turnId: o.required('turnId', asString),
    );
  }

  final RemoteDelegationKey key;
  final int revision;
  final String turnId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AckRemoteReceipt',
    'key': key.toJson(),
    'revision': revision,
    'turnId': turnId,
  };
}

final class DecideRemoteApproval implements Command {
  const DecideRemoteApproval({required this.key, required this.approvalId, required this.decision, this.reason});

  factory DecideRemoteApproval.fromJson(Object? json) {
    final o = JsonObject(json, 'DecideRemoteApproval');
    return DecideRemoteApproval(
      key: o.required('key', RemoteDelegationKey.fromJson),
      approvalId: o.required('approvalId', asString),
      decision: o.required('decision', DecideRemoteApprovalDecision.fromJson),
      reason: o.optional('reason', asString),
    );
  }

  final RemoteDelegationKey key;
  final String approvalId;
  final DecideRemoteApprovalDecision decision;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DecideRemoteApproval',
    'key': key.toJson(),
    'approvalId': approvalId,
    'decision': decision.value,
    'reason': ?reason,
  };
}

enum DecideRemoteApprovalDecision {
  allowOnce('allowOnce'),
  escalate('escalate');

  const DecideRemoteApprovalDecision(this.value);
  factory DecideRemoteApprovalDecision.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class CancelRemoteDelegation implements Command {
  const CancelRemoteDelegation({required this.key, required this.cancelId});

  factory CancelRemoteDelegation.fromJson(Object? json) {
    final o = JsonObject(json, 'CancelRemoteDelegation');
    return CancelRemoteDelegation(
      key: o.required('key', RemoteDelegationKey.fromJson),
      cancelId: o.required('cancelId', asString),
    );
  }

  final RemoteDelegationKey key;
  final String cancelId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CancelRemoteDelegation',
    'key': key.toJson(),
    'cancelId': cancelId,
  };
}

/// 发起会话给自己派到对端的子会话发消息。MCP 门面发给 A，A 再原样发给 B。
final class SendRemoteMessage implements Command {
  const SendRemoteMessage({required this.key, required this.messageId, required this.text, this.steer});

  factory SendRemoteMessage.fromJson(Object? json) {
    final o = JsonObject(json, 'SendRemoteMessage');
    return SendRemoteMessage(
      key: o.required('key', RemoteDelegationKey.fromJson),
      messageId: o.required('messageId', asString),
      text: o.required('text', asString),
      steer: o.optional('steer', asBool),
    );
  }

  final RemoteDelegationKey key;
  /// 幂等键。结果不明时用同一个值重发。
  final String messageId;
  final String text;
  /// 插入子会话正在进行的一轮。省略时开始新一轮。
  final bool? steer;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SendRemoteMessage',
    'key': key.toJson(),
    'messageId': messageId,
    'text': text,
    'steer': ?steer,
  };
}

final class GetRemoteDelegationTree implements Command {
  const GetRemoteDelegationTree({required this.key});

  factory GetRemoteDelegationTree.fromJson(Object? json) {
    final o = JsonObject(json, 'GetRemoteDelegationTree');
    return GetRemoteDelegationTree(
      key: o.required('key', RemoteDelegationKey.fromJson),
    );
  }

  final RemoteDelegationKey key;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetRemoteDelegationTree',
    'key': key.toJson(),
  };
}

final class GetRemoteExecution implements Command {
  const GetRemoteExecution({required this.peerId, required this.runtimeId});

  factory GetRemoteExecution.fromJson(Object? json) {
    final o = JsonObject(json, 'GetRemoteExecution');
    return GetRemoteExecution(
      peerId: o.required('peerId', asString),
      runtimeId: o.required('runtimeId', asString),
    );
  }

  final String peerId;
  final String runtimeId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetRemoteExecution',
    'peerId': peerId,
    'runtimeId': runtimeId,
  };
}

final class SetRemoteExecution implements Command {
  const SetRemoteExecution({required this.peerId, required this.runtimeId, required this.enabled});

  factory SetRemoteExecution.fromJson(Object? json) {
    final o = JsonObject(json, 'SetRemoteExecution');
    return SetRemoteExecution(
      peerId: o.required('peerId', asString),
      runtimeId: o.required('runtimeId', asString),
      enabled: o.required('enabled', asBool),
    );
  }

  final String peerId;
  final String runtimeId;
  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetRemoteExecution',
    'peerId': peerId,
    'runtimeId': runtimeId,
    'enabled': enabled,
  };
}

final class RemoteHostReply implements Command {
  const RemoteHostReply({required this.runId, required this.callId, required this.data});

  factory RemoteHostReply.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteHostReply');
    return RemoteHostReply(
      runId: o.required('runId', asString),
      callId: o.required('callId', asString),
      data: o.required('data', RemoteHostData.fromJson),
    );
  }

  final String runId;
  final String callId;
  final RemoteHostData data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteHostReply',
    'runId': runId,
    'callId': callId,
    'data': data.toJson(),
  };
}

sealed class RemoteHostData {
  factory RemoteHostData.fromJson(Object? json) => switch (tagOf(json)) {
    'chunk' => HostChunk.fromJson(json),
    'ready' => HostReady.fromJson(json),
    'exit' => HostExit.fromJson(json),
    'done' => HostDone.fromJson(json),
    'error' => HostError.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class HostChunk implements RemoteHostData {
  const HostChunk({required this.text, this.stream, this.path});

  factory HostChunk.fromJson(Object? json) {
    final o = JsonObject(json, 'chunk');
    return HostChunk(
      text: o.required('text', asString),
      stream: o.optional('stream', HostChunkStream.fromJson),
      path: o.optional('path', asString),
    );
  }

  final String text;
  final HostChunkStream? stream;
  final String? path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'chunk',
    'text': text,
    if (stream case final v?) 'stream': v.value,
    'path': ?path,
  };
}

enum HostChunkStream {
  stdout('stdout'),
  stderr('stderr');

  const HostChunkStream(this.value);
  factory HostChunkStream.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class HostReady implements RemoteHostData {
  const HostReady();

  factory HostReady.fromJson(Object? json) {
    JsonObject(json, 'ready');
    return const HostReady();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ready',
  };
}

final class HostExit implements RemoteHostData {
  const HostExit({this.code, required this.cancelled, required this.timedOut});

  factory HostExit.fromJson(Object? json) {
    final o = JsonObject(json, 'exit');
    return HostExit(
      code: o.optional('code', asInt),
      cancelled: o.required('cancelled', asBool),
      timedOut: o.required('timedOut', asBool),
    );
  }

  final int? code;
  final bool cancelled;
  final bool timedOut;

  @override
  Map<String, Object?> toJson() => {
    'type': 'exit',
    'code': ?code,
    'cancelled': cancelled,
    'timedOut': timedOut,
  };
}

final class HostDone implements RemoteHostData {
  const HostDone({this.cwd, this.platform});

  factory HostDone.fromJson(Object? json) {
    final o = JsonObject(json, 'done');
    return HostDone(
      cwd: o.optional('cwd', asString),
      platform: o.optional('platform', asString),
    );
  }

  final String? cwd;
  final String? platform;

  @override
  Map<String, Object?> toJson() => {
    'type': 'done',
    'cwd': ?cwd,
    'platform': ?platform,
  };
}

final class HostError implements RemoteHostData {
  const HostError({required this.message});

  factory HostError.fromJson(Object? json) {
    final o = JsonObject(json, 'error');
    return HostError(
      message: o.required('message', asString),
    );
  }

  final String message;

  @override
  Map<String, Object?> toJson() => {
    'type': 'error',
    'message': message,
  };
}

final class ListRemoteRuntimes implements Command {
  const ListRemoteRuntimes();

  factory ListRemoteRuntimes.fromJson(Object? json) {
    JsonObject(json, 'ListRemoteRuntimes');
    return const ListRemoteRuntimes();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListRemoteRuntimes',
  };
}

final class ListRemoteCommands implements Command {
  const ListRemoteCommands({required this.runtimeId, required this.skills});

  factory ListRemoteCommands.fromJson(Object? json) {
    final o = JsonObject(json, 'ListRemoteCommands');
    return ListRemoteCommands(
      runtimeId: o.required('runtimeId', asString),
      skills: o.required('skills', listOf(ListRemoteCommandsSkillsItem.fromJson)),
    );
  }

  final String runtimeId;
  final List<ListRemoteCommandsSkillsItem> skills;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListRemoteCommands',
    'runtimeId': runtimeId,
    'skills': [for (final e in skills) e.toJson()],
  };
}

final class ListRemoteCommandsSkillsItem {
  const ListRemoteCommandsSkillsItem({required this.name, required this.header});

  factory ListRemoteCommandsSkillsItem.fromJson(Object? json) {
    final o = JsonObject(json);
    return ListRemoteCommandsSkillsItem(
      name: o.required('name', asString),
      header: o.required('header', asString),
    );
  }

  final String name;
  final String header;

  Map<String, Object?> toJson() => {
    'name': name,
    'header': header,
  };
}

final class OpenRemoteRun implements Command {
  const OpenRemoteRun({required this.sessionId, required this.runId, required this.runtimeId, this.resumeRunId, required this.config, required this.unattended, this.attachments, required this.tools, this.builtinPluginTools});

  factory OpenRemoteRun.fromJson(Object? json) {
    final o = JsonObject(json, 'OpenRemoteRun');
    return OpenRemoteRun(
      sessionId: o.required('sessionId', asString),
      runId: o.required('runId', asString),
      runtimeId: o.required('runtimeId', asString),
      resumeRunId: o.optional('resumeRunId', asString),
      config: o.required('config', SessionConfig.fromJson),
      unattended: o.required('unattended', asBool),
      attachments: o.optional('attachments', asString),
      tools: o.required('tools', listOf(PluginTool.fromJson)),
      builtinPluginTools: o.optional('builtinPluginTools', listOf(asString)),
    );
  }

  final String sessionId;
  final String runId;
  final String runtimeId;
  final String? resumeRunId;
  final SessionConfig config;
  final bool unattended;
  /// A 保存用户附件的目录，读取时不另行审批。
  final String? attachments;
  final List<PluginTool> tools;
  /// tools 中由发起端内置插件提供的工具名，以及协作不需要审批时的协作工具名。缺省时不声明免审批。
  final List<String>? builtinPluginTools;

  @override
  Map<String, Object?> toJson() => {
    'type': 'OpenRemoteRun',
    'sessionId': sessionId,
    'runId': runId,
    'runtimeId': runtimeId,
    'resumeRunId': ?resumeRunId,
    'config': config.toJson(),
    'unattended': unattended,
    'attachments': ?attachments,
    'tools': [for (final e in tools) e.toJson()],
    'builtinPluginTools': ?builtinPluginTools,
  };
}

final class PluginTool {
  const PluginTool({required this.name, required this.description, required this.inputSchema});

  factory PluginTool.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginTool(
      name: o.required('name', asString),
      description: o.required('description', asString),
      inputSchema: o.required('inputSchema', mapOf(asJson)),
    );
  }

  final String name;
  final String description;
  final Map<String, Object?> inputSchema;

  Map<String, Object?> toJson() => {
    'name': name,
    'description': description,
    'inputSchema': inputSchema,
  };
}

final class WatchRemoteRun implements Command {
  const WatchRemoteRun({required this.runId});

  factory WatchRemoteRun.fromJson(Object? json) {
    final o = JsonObject(json, 'WatchRemoteRun');
    return WatchRemoteRun(
      runId: o.required('runId', asString),
    );
  }

  final String runId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'WatchRemoteRun',
    'runId': runId,
  };
}

final class RemoteRunInput implements Command {
  const RemoteRunInput({required this.runId, required this.input});

  factory RemoteRunInput.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteRunInput');
    return RemoteRunInput(
      runId: o.required('runId', asString),
      input: o.required('input', RemoteRunInputInput.fromJson),
    );
  }

  final String runId;
  final RemoteRunInputInput input;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteRunInput',
    'runId': runId,
    'input': input.toJson(),
  };
}

sealed class RemoteRunInputInput {
  factory RemoteRunInputInput.fromJson(Object? json) => switch (tagOf(json)) {
    'send' => RemoteSend.fromJson(json),
    'steer' => RemoteSteer.fromJson(json),
    'stopBackgroundTask' => RemoteStopBackgroundTask.fromJson(json),
    'cancel' => RemoteCancel.fromJson(json),
    'configure' => RemoteConfigure.fromJson(json),
    'close' => RemoteClose.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class RemoteSend implements RemoteRunInputInput {
  const RemoteSend({required this.turn, this.continues, this.images});

  factory RemoteSend.fromJson(Object? json) {
    final o = JsonObject(json, 'send');
    return RemoteSend(
      turn: o.required('turn', Turn.fromJson),
      continues: o.optional('continues', asBool),
      images: o.optional('images', listOf(RemoteImage.fromJson)),
    );
  }

  final Turn turn;
  /// 接着读原生端自己开始的续写，不发送输入。沿用 B 上已生效的配置。
  final bool? continues;
  final List<RemoteImage>? images;

  @override
  Map<String, Object?> toJson() => {
    'type': 'send',
    'turn': turn.toJson(),
    'continues': ?continues,
    if (images case final v?) 'images': [for (final e in v) e.toJson()],
  };
}

final class Turn implements CommandResult, Entity {
  const Turn({this.references, this.remoteReferences, this.resourceReferences, this.partners, this.replyFrom, this.origin, required this.id, required this.runId, required this.text, required this.config, required this.status, this.error, this.reason, this.startedAt, this.endedAt});

  factory Turn.fromJson(Object? json) {
    final o = JsonObject(json, 'Turn');
    return Turn(
      references: o.optional('references', listOf(asString)),
      remoteReferences: o.optional('remoteReferences', listOf(RemoteSessionReferencesItem.fromJson)),
      resourceReferences: o.optional('resourceReferences', listOf(ResourceReference.fromJson)),
      partners: o.optional('partners', listOf(PartnerRef.fromJson)),
      replyFrom: o.optional('replyFrom', asString),
      origin: o.optional('origin', TurnOrigin.fromJson),
      id: o.required('id', asString),
      runId: o.required('runId', asString),
      text: o.required('text', asString),
      config: o.required('config', SessionConfig.fromJson),
      status: o.required('status', ExecutionStatus.fromJson),
      error: o.optional('error', TurnError.fromJson),
      reason: o.optional('reason', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
    );
  }

  final List<String>? references;
  final List<RemoteSessionReferencesItem>? remoteReferences;
  final List<ResourceReference>? resourceReferences;
  final List<PartnerRef>? partners;
  final String? replyFrom;
  final TurnOrigin? origin;
  @override
  final String id;
  final String runId;
  final String text;
  final SessionConfig config;
  final ExecutionStatus status;
  final TurnError? error;
  final String? reason;
  final int? startedAt;
  final int? endedAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Turn',
    'references': ?references,
    if (remoteReferences case final v?) 'remoteReferences': [for (final e in v) e.toJson()],
    if (resourceReferences case final v?) 'resourceReferences': [for (final e in v) e.toJson()],
    if (partners case final v?) 'partners': [for (final e in v) e.toJson()],
    'replyFrom': ?replyFrom,
    if (origin case final v?) 'origin': v.toJson(),
    'id': id,
    'runId': runId,
    'text': text,
    'config': config.toJson(),
    'status': status.value,
    if (error case final v?) 'error': v.toJson(),
    'reason': ?reason,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
  };
}

final class TurnOrigin {
  const TurnOrigin({required this.kind, required this.pluginId});

  factory TurnOrigin.fromJson(Object? json) {
    final o = JsonObject(json);
    return TurnOrigin(
      kind: o.required('kind', asString),
      pluginId: o.required('pluginId', asString),
    );
  }

  final String kind;
  final String pluginId;

  Map<String, Object?> toJson() => {
    'kind': kind,
    'pluginId': pluginId,
  };
}

enum ExecutionStatus {
  running('running'),
  completed('completed'),
  failed('failed'),
  cancelled('cancelled');

  const ExecutionStatus(this.value);
  factory ExecutionStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class TurnError {
  const TurnError({required this.kind, this.retryAt});

  factory TurnError.fromJson(Object? json) {
    final o = JsonObject(json);
    return TurnError(
      kind: o.required('kind', TurnErrorKind.fromJson),
      retryAt: o.optional('retryAt', asInt),
    );
  }

  final TurnErrorKind kind;
  final int? retryAt;

  Map<String, Object?> toJson() => {
    'kind': kind.value,
    'retryAt': ?retryAt,
  };
}

enum TurnErrorKind {
  quotaExhausted('quota_exhausted'),
  rateLimited('rate_limited'),
  authenticationFailed('authentication_failed'),
  modelNotFound('model_not_found'),
  overloaded('overloaded'),
  transport('transport'),
  plugin('plugin'),
  other('other');

  const TurnErrorKind(this.value);
  factory TurnErrorKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// A 上的图片附件，由 B 经 RemoteHostCall 读取内容。
final class RemoteImage {
  const RemoteImage({required this.path, required this.mimeType});

  factory RemoteImage.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteImage(
      path: o.required('path', asString),
      mimeType: o.required('mimeType', asString),
    );
  }

  final String path;
  final String mimeType;

  Map<String, Object?> toJson() => {
    'path': path,
    'mimeType': mimeType,
  };
}

final class RemoteSteer implements RemoteRunInputInput {
  const RemoteSteer({this.steerId, required this.turnId, required this.text, this.images});

  factory RemoteSteer.fromJson(Object? json) {
    final o = JsonObject(json, 'steer');
    return RemoteSteer(
      steerId: o.optional('steerId', asString),
      turnId: o.required('turnId', asString),
      text: o.required('text', asString),
      images: o.optional('images', listOf(RemoteImage.fromJson)),
    );
  }

  /// 需要在原生端入队时通知调用端的插话标识。
  final String? steerId;
  final String turnId;
  final String text;
  final List<RemoteImage>? images;

  @override
  Map<String, Object?> toJson() => {
    'type': 'steer',
    'steerId': ?steerId,
    'turnId': turnId,
    'text': text,
    if (images case final v?) 'images': [for (final e in v) e.toJson()],
  };
}

final class RemoteStopBackgroundTask implements RemoteRunInputInput {
  const RemoteStopBackgroundTask({required this.taskId});

  factory RemoteStopBackgroundTask.fromJson(Object? json) {
    final o = JsonObject(json, 'stopBackgroundTask');
    return RemoteStopBackgroundTask(
      taskId: o.required('taskId', asString),
    );
  }

  final String taskId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'stopBackgroundTask',
    'taskId': taskId,
  };
}

final class RemoteCancel implements RemoteRunInputInput {
  const RemoteCancel({required this.turnId});

  factory RemoteCancel.fromJson(Object? json) {
    final o = JsonObject(json, 'cancel');
    return RemoteCancel(
      turnId: o.required('turnId', asString),
    );
  }

  final String turnId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'cancel',
    'turnId': turnId,
  };
}

final class RemoteConfigure implements RemoteRunInputInput {
  const RemoteConfigure({required this.config, required this.unattended});

  factory RemoteConfigure.fromJson(Object? json) {
    final o = JsonObject(json, 'configure');
    return RemoteConfigure(
      config: o.required('config', SessionConfig.fromJson),
      unattended: o.required('unattended', asBool),
    );
  }

  final SessionConfig config;
  final bool unattended;

  @override
  Map<String, Object?> toJson() => {
    'type': 'configure',
    'config': config.toJson(),
    'unattended': unattended,
  };
}

final class RemoteClose implements RemoteRunInputInput {
  const RemoteClose();

  factory RemoteClose.fromJson(Object? json) {
    JsonObject(json, 'close');
    return const RemoteClose();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'close',
  };
}

final class ResolveRemoteCallback implements Command {
  const ResolveRemoteCallback({required this.runId, required this.callbackId, required this.result});

  factory ResolveRemoteCallback.fromJson(Object? json) {
    final o = JsonObject(json, 'ResolveRemoteCallback');
    return ResolveRemoteCallback(
      runId: o.required('runId', asString),
      callbackId: o.required('callbackId', asString),
      result: o.required('result', ResolveRemoteCallbackResult.fromJson),
    );
  }

  final String runId;
  final String callbackId;
  final ResolveRemoteCallbackResult result;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResolveRemoteCallback',
    'runId': runId,
    'callbackId': callbackId,
    'result': result.toJson(),
  };
}

sealed class ResolveRemoteCallbackResult {
  factory ResolveRemoteCallbackResult.fromJson(Object? json) => switch (tagOf(json)) {
    'approval' => RemoteApprovalResult.fromJson(json),
    'question' => RemoteQuestionResult.fromJson(json),
    'questionSkipped' => RemoteQuestionSkip.fromJson(json),
    'toolCall' => RemoteToolResult.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class RemoteApprovalResult implements ResolveRemoteCallbackResult {
  const RemoteApprovalResult({required this.decision});

  factory RemoteApprovalResult.fromJson(Object? json) {
    final o = JsonObject(json, 'approval');
    return RemoteApprovalResult(
      decision: o.required('decision', ApprovalDecision.fromJson),
    );
  }

  final ApprovalDecision decision;

  @override
  Map<String, Object?> toJson() => {
    'type': 'approval',
    'decision': decision.value,
  };
}

final class RemoteQuestionResult implements ResolveRemoteCallbackResult {
  const RemoteQuestionResult({required this.answer});

  factory RemoteQuestionResult.fromJson(Object? json) {
    final o = JsonObject(json, 'question');
    return RemoteQuestionResult(
      answer: o.required('answer', QuestionAnswer.fromJson),
    );
  }

  final QuestionAnswer answer;

  @override
  Map<String, Object?> toJson() => {
    'type': 'question',
    'answer': answer.toJson(),
  };
}

/// 仅响应明确带 canSkip 的普通提问。用户自行发出消息时不再重复发送跳过通知。
final class RemoteQuestionSkip implements ResolveRemoteCallbackResult {
  const RemoteQuestionSkip({this.byMessage});

  factory RemoteQuestionSkip.fromJson(Object? json) {
    final o = JsonObject(json, 'questionSkipped');
    return RemoteQuestionSkip(
      byMessage: o.optional('byMessage', asBool),
    );
  }

  final bool? byMessage;

  @override
  Map<String, Object?> toJson() => {
    'type': 'questionSkipped',
    'byMessage': ?byMessage,
  };
}

final class RemoteToolResult implements ResolveRemoteCallbackResult {
  const RemoteToolResult({required this.text, this.isError});

  factory RemoteToolResult.fromJson(Object? json) {
    final o = JsonObject(json, 'toolCall');
    return RemoteToolResult(
      text: o.required('text', asString),
      isError: o.optional('isError', asBool),
    );
  }

  final String text;
  final bool? isError;

  @override
  Map<String, Object?> toJson() => {
    'type': 'toolCall',
    'text': text,
    'isError': ?isError,
  };
}

final class InspectPlugin implements Command {
  const InspectPlugin({required this.path});

  factory InspectPlugin.fromJson(Object? json) {
    final o = JsonObject(json, 'InspectPlugin');
    return InspectPlugin(
      path: o.required('path', asString),
    );
  }

  final String path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'InspectPlugin',
    'path': path,
  };
}

final class InstallPlugin implements Command {
  const InstallPlugin({required this.path, required this.digest, this.link});

  factory InstallPlugin.fromJson(Object? json) {
    final o = JsonObject(json, 'InstallPlugin');
    return InstallPlugin(
      path: o.required('path', asString),
      digest: o.required('digest', asString),
      link: o.optional('link', asBool),
    );
  }

  final String path;
  final String digest;
  final bool? link;

  @override
  Map<String, Object?> toJson() => {
    'type': 'InstallPlugin',
    'path': path,
    'digest': digest,
    'link': ?link,
  };
}

final class SetPluginEnabled implements Command {
  const SetPluginEnabled({required this.pluginId, required this.enabled, this.autoBind});

  factory SetPluginEnabled.fromJson(Object? json) {
    final o = JsonObject(json, 'SetPluginEnabled');
    return SetPluginEnabled(
      pluginId: o.required('pluginId', asString),
      enabled: o.required('enabled', asBool),
      autoBind: o.optional('autoBind', asBool),
    );
  }

  final String pluginId;
  final bool enabled;
  final bool? autoBind;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetPluginEnabled',
    'pluginId': pluginId,
    'enabled': enabled,
    'autoBind': ?autoBind,
  };
}

final class RemovePlugin implements Command {
  const RemovePlugin({required this.pluginId});

  factory RemovePlugin.fromJson(Object? json) {
    final o = JsonObject(json, 'RemovePlugin');
    return RemovePlugin(
      pluginId: o.required('pluginId', asString),
    );
  }

  final String pluginId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemovePlugin',
    'pluginId': pluginId,
  };
}

final class ListPlugins implements Command {
  const ListPlugins({this.subscribe});

  factory ListPlugins.fromJson(Object? json) {
    final o = JsonObject(json, 'ListPlugins');
    return ListPlugins(
      subscribe: o.optional('subscribe', asBool),
    );
  }

  final bool? subscribe;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListPlugins',
    'subscribe': ?subscribe,
  };
}

final class GetPluginView implements Command {
  const GetPluginView({required this.pluginId, required this.viewId, this.sessionId, this.projectId, this.subscribe});

  factory GetPluginView.fromJson(Object? json) {
    final o = JsonObject(json, 'GetPluginView');
    return GetPluginView(
      pluginId: o.required('pluginId', asString),
      viewId: o.required('viewId', asString),
      sessionId: o.optional('sessionId', asString),
      projectId: o.optional('projectId', asString),
      subscribe: o.optional('subscribe', asBool),
    );
  }

  final String pluginId;
  final String viewId;
  final String? sessionId;
  final String? projectId;
  final bool? subscribe;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetPluginView',
    'pluginId': pluginId,
    'viewId': viewId,
    'sessionId': ?sessionId,
    'projectId': ?projectId,
    'subscribe': ?subscribe,
  };
}

final class GetPluginAsset implements Command {
  const GetPluginAsset({required this.pluginId, required this.path, this.offset});

  factory GetPluginAsset.fromJson(Object? json) {
    final o = JsonObject(json, 'GetPluginAsset');
    return GetPluginAsset(
      pluginId: o.required('pluginId', asString),
      path: o.required('path', asString),
      offset: o.optional('offset', asInt),
    );
  }

  final String pluginId;
  final String path;
  final int? offset;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GetPluginAsset',
    'pluginId': pluginId,
    'path': path,
    'offset': ?offset,
  };
}

final class OpenPluginPanel implements Command {
  const OpenPluginPanel({required this.pluginId, required this.viewId, this.sessionId, this.projectId, this.locale, this.state});

  factory OpenPluginPanel.fromJson(Object? json) {
    final o = JsonObject(json, 'OpenPluginPanel');
    return OpenPluginPanel(
      pluginId: o.required('pluginId', asString),
      viewId: o.required('viewId', asString),
      sessionId: o.optional('sessionId', asString),
      projectId: o.optional('projectId', asString),
      locale: o.optional('locale', OpenPluginPanelLocale.fromJson),
      state: o.optional<Object?>('state', asJson),
    );
  }

  final String pluginId;
  final String viewId;
  final String? sessionId;
  final String? projectId;
  final OpenPluginPanelLocale? locale;
  final Object? state;

  @override
  Map<String, Object?> toJson() => {
    'type': 'OpenPluginPanel',
    'pluginId': pluginId,
    'viewId': viewId,
    'sessionId': ?sessionId,
    'projectId': ?projectId,
    if (locale case final v?) 'locale': v.value,
    'state': ?state,
  };
}

enum OpenPluginPanelLocale {
  zh('zh'),
  en('en');

  const OpenPluginPanelLocale(this.value);
  factory OpenPluginPanelLocale.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginPanelMessage implements Command {
  const PluginPanelMessage({required this.streamId, required this.payload});

  factory PluginPanelMessage.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginPanelMessage');
    return PluginPanelMessage(
      streamId: o.required('streamId', asString),
      payload: o.required('payload', asJson),
    );
  }

  final String streamId;
  final Object? payload;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginPanelMessage',
    'streamId': streamId,
    'payload': payload,
  };
}

final class ClosePluginPanel implements Command {
  const ClosePluginPanel({required this.streamId});

  factory ClosePluginPanel.fromJson(Object? json) {
    final o = JsonObject(json, 'ClosePluginPanel');
    return ClosePluginPanel(
      streamId: o.required('streamId', asString),
    );
  }

  final String streamId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ClosePluginPanel',
    'streamId': streamId,
  };
}

final class InvokePluginAction implements Command {
  const InvokePluginAction({required this.pluginId, required this.actionId, this.viewId, this.itemId, this.sessionId, this.projectId, required this.values});

  factory InvokePluginAction.fromJson(Object? json) {
    final o = JsonObject(json, 'InvokePluginAction');
    return InvokePluginAction(
      pluginId: o.required('pluginId', asString),
      actionId: o.required('actionId', asString),
      viewId: o.optional('viewId', asString),
      itemId: o.optional('itemId', asString),
      sessionId: o.optional('sessionId', asString),
      projectId: o.optional('projectId', asString),
      values: o.required('values', mapOf(asJson)),
    );
  }

  final String pluginId;
  final String actionId;
  final String? viewId;
  final String? itemId;
  final String? sessionId;
  final String? projectId;
  final Map<String, Object?> values;

  @override
  Map<String, Object?> toJson() => {
    'type': 'InvokePluginAction',
    'pluginId': pluginId,
    'actionId': actionId,
    'viewId': ?viewId,
    'itemId': ?itemId,
    'sessionId': ?sessionId,
    'projectId': ?projectId,
    'values': values,
  };
}

final class SetSessionPlugins implements Command {
  const SetSessionPlugins({required this.sessionId, required this.plugins});

  factory SetSessionPlugins.fromJson(Object? json) {
    final o = JsonObject(json, 'SetSessionPlugins');
    return SetSessionPlugins(
      sessionId: o.required('sessionId', asString),
      plugins: o.required('plugins', listOf(SessionPlugin.fromJson)),
    );
  }

  final String sessionId;
  final List<SessionPlugin> plugins;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SetSessionPlugins',
    'sessionId': sessionId,
    'plugins': [for (final e in plugins) e.toJson()],
  };
}

final class CallPluginTool implements Command {
  const CallPluginTool({required this.name, required this.arguments});

  factory CallPluginTool.fromJson(Object? json) {
    final o = JsonObject(json, 'CallPluginTool');
    return CallPluginTool(
      name: o.required('name', asString),
      arguments: o.required('arguments', mapOf(asJson)),
    );
  }

  final String name;
  final Map<String, Object?> arguments;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CallPluginTool',
    'name': name,
    'arguments': arguments,
  };
}

final class Response implements Message {
  const Response({required this.requestId, required this.result});

  factory Response.fromJson(Object? json) {
    final o = JsonObject(json, 'Response');
    return Response(
      requestId: o.required('requestId', asString),
      result: o.required('result', CommandResult.fromJson),
    );
  }

  final String requestId;
  final CommandResult result;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Response',
    'requestId': requestId,
    'result': result.toJson(),
  };
}

sealed class CommandResult {
  factory CommandResult.fromJson(Object? json) => switch (tagOf(json)) {
    'DaemonStatus' => DaemonStatus.fromJson(json),
    'LogStatus' => LogStatus.fromJson(json),
    'LogData' => LogData.fromJson(json),
    'Device' => Device.fromJson(json),
    'LanStatus' => LanStatus.fromJson(json),
    'DirectAssistStatus' => DirectAssistStatus.fromJson(json),
    'RelayStatus' => RelayStatus.fromJson(json),
    'RelayKeyBackup' => RelayKeyBackup.fromJson(json),
    'DirectChannelAnswer' => DirectChannelAnswer.fromJson(json),
    'UpdateStatus' => UpdateStatus.fromJson(json),
    'PairingOfferResult' => PairingOfferResult.fromJson(json),
    'ListTrustedClientsResult' => ListTrustedClientsResult.fromJson(json),
    'ListProjectsResult' => ListProjectsResult.fromJson(json),
    'ListDirectoryResult' => ListDirectoryResult.fromJson(json),
    'ProjectPreview' => ProjectPreview.fromJson(json),
    'Project' => Project.fromJson(json),
    'ListRuntimesResult' => ListRuntimesResult.fromJson(json),
    'Runtime' => Runtime.fromJson(json),
    'RuntimeUpdateInfo' => RuntimeUpdateInfo.fromJson(json),
    'ListSessionsResult' => ListSessionsResult.fromJson(json),
    'ListWorktreeBranchesResult' => ListWorktreeBranchesResult.fromJson(json),
    'ListImportableSessionsResult' => ListImportableSessionsResult.fromJson(json),
    'Subscribed' => Subscribed.fromJson(json),
    'Snapshot' => Snapshot.fromJson(json),
    'Delegation' => Delegation.fromJson(json),
    'DelegationTree' => DelegationTree.fromJson(json),
    'DelegationPage' => DelegationPage.fromJson(json),
    'HistoryPage' => HistoryPage.fromJson(json),
    'HandoffPreview' => HandoffPreview.fromJson(json),
    'AttachmentUpload' => AttachmentUpload.fromJson(json),
    'AttachmentData' => AttachmentData.fromJson(json),
    'SessionImageData' => SessionImageData.fromJson(json),
    'ArtifactFileData' => ArtifactFileData.fromJson(json),
    'ArtifactList' => ArtifactList.fromJson(json),
    'ArtifactDetailResult' => ArtifactDetailResult.fromJson(json),
    'TodoList' => TodoList.fromJson(json),
    'ResourceGranted' => ResourceGranted.fromJson(json),
    'ResourceResult' => ResourceResult.fromJson(json),
    'TodoResult' => TodoResult.fromJson(json),
    'NoteList' => NoteList.fromJson(json),
    'NoteDetailResult' => NoteDetailResult.fromJson(json),
    'NotePreview' => NotePreview.fromJson(json),
    'NoteResult' => NoteResult.fromJson(json),
    'AvatarData' => AvatarData.fromJson(json),
    'SessionInjections' => SessionInjections.fromJson(json),
    'GlobalDelegationTools' => GlobalDelegationTools.fromJson(json),
    'AgentApproval' => AgentApproval.fromJson(json),
    'AssistSettings' => AssistSettings.fromJson(json),
    'InputSuggestion' => InputSuggestion.fromJson(json),
    'CommandList' => CommandList.fromJson(json),
    'FileMatches' => FileMatches.fromJson(json),
    'MessageMatches' => MessageMatches.fromJson(json),
    'ProjectRemoved' => ProjectRemoved.fromJson(json),
    'SessionDeleted' => SessionDeleted.fromJson(json),
    'UsageRequestPage' => UsageRequestPage.fromJson(json),
    'UsageSummary' => UsageSummary.fromJson(json),
    'ContextStatus' => ContextStatus.fromJson(json),
    'ContextSettings' => ContextSettings.fromJson(json),
    'InstructionSettings' => InstructionSettings.fromJson(json),
    'ProxySettings' => ProxySettings.fromJson(json),
    'PartnerList' => PartnerList.fromJson(json),
    'Ok' => Ok.fromJson(json),
    'Session' => Session.fromJson(json),
    'Turn' => Turn.fromJson(json),
    'PeerIdentity' => PeerIdentity.fromJson(json),
    'PeerTarget' => PeerTarget.fromJson(json),
    'PeerList' => PeerList.fromJson(json),
    'PeerGrant' => PeerGrant.fromJson(json),
    'DelegationTargets' => DelegationTargets.fromJson(json),
    'RemoteProjects' => RemoteProjects.fromJson(json),
    'PeerGroups' => PeerGroups.fromJson(json),
    'PeerBinding' => PeerBinding.fromJson(json),
    'ResolvedTarget' => ResolvedTarget.fromJson(json),
    'RemoteDelegationStatus' => RemoteDelegationStatus.fromJson(json),
    'RemoteDelegationSubtree' => RemoteDelegationSubtree.fromJson(json),
    'RemoteExecution' => RemoteExecution.fromJson(json),
    'RemoteRuntimes' => RemoteRuntimes.fromJson(json),
    'RemoteRun' => RemoteRun.fromJson(json),
    'PluginPreview' => PluginPreview.fromJson(json),
    'PluginInfo' => PluginInfo.fromJson(json),
    'PluginList' => PluginList.fromJson(json),
    'PluginView' => PluginView.fromJson(json),
    'PluginAsset' => PluginAsset.fromJson(json),
    'PluginPanelOpened' => PluginPanelOpened.fromJson(json),
    'PluginActionResult' => PluginActionResult.fromJson(json),
    'PluginToolResult' => PluginToolResult.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class DaemonStatus implements CommandResult {
  const DaemonStatus({required this.busy});

  factory DaemonStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'DaemonStatus');
    return DaemonStatus(
      busy: o.required('busy', asBool),
    );
  }

  final bool busy;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DaemonStatus',
    'busy': busy,
  };
}

final class LogStatus implements CommandResult {
  const LogStatus({required this.testEnabled, this.testExpiresAt, required this.sizeBytes, required this.writeStopped});

  factory LogStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'LogStatus');
    return LogStatus(
      testEnabled: o.required('testEnabled', asBool),
      testExpiresAt: o.optional('testExpiresAt', asInt),
      sizeBytes: o.required('sizeBytes', asInt),
      writeStopped: o.required('writeStopped', asBool),
    );
  }

  final bool testEnabled;
  final int? testExpiresAt;
  final int sizeBytes;
  final bool writeStopped;

  @override
  Map<String, Object?> toJson() => {
    'type': 'LogStatus',
    'testEnabled': testEnabled,
    'testExpiresAt': ?testExpiresAt,
    'sizeBytes': sizeBytes,
    'writeStopped': writeStopped,
  };
}

final class LogData implements CommandResult {
  const LogData({required this.data, required this.truncated});

  factory LogData.fromJson(Object? json) {
    final o = JsonObject(json, 'LogData');
    return LogData(
      data: o.required('data', asString),
      truncated: o.required('truncated', asBool),
    );
  }

  /// gzip 压缩的 JSONL，最多 512 KiB，再编码为 base64。
  final String data;
  /// 是否因超限丢弃了较早的日志。
  final bool truncated;

  @override
  Map<String, Object?> toJson() => {
    'type': 'LogData',
    'data': data,
    'truncated': truncated,
  };
}

final class LanStatus implements CommandResult {
  const LanStatus({this.tailscaleAddress, required this.enabled, required this.port});

  factory LanStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'LanStatus');
    return LanStatus(
      tailscaleAddress: o.optional('tailscaleAddress', asString),
      enabled: o.required('enabled', asBool),
      port: o.required('port', asInt),
    );
  }

  final String? tailscaleAddress;
  final bool enabled;
  final int port;

  @override
  Map<String, Object?> toJson() => {
    'type': 'LanStatus',
    'tailscaleAddress': ?tailscaleAddress,
    'enabled': enabled,
    'port': port,
  };
}

final class DirectAssistStatus implements CommandResult {
  const DirectAssistStatus({required this.enabled, this.state});

  factory DirectAssistStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'DirectAssistStatus');
    return DirectAssistStatus(
      enabled: o.required('enabled', asBool),
      state: o.optional('state', DirectAssistStatusState.fromJson),
    );
  }

  final bool enabled;
  final DirectAssistStatusState? state;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DirectAssistStatus',
    'enabled': enabled,
    if (state case final v?) 'state': v.value,
  };
}

enum DirectAssistStatusState {
  waiting('waiting'),
  connecting('connecting'),
  online('online'),
  unavailable('unavailable');

  const DirectAssistStatusState(this.value);
  factory DirectAssistStatusState.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// state 只在开启时出现，reason 只在 state 为 stopped 时出现。
final class RelayStatus implements CommandResult {
  const RelayStatus({this.autoIssue, this.full, this.tier, this.keyStatus, this.remainingBytes, this.renewsAt, required this.enabled, this.url, this.state, this.reason});

  factory RelayStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'RelayStatus');
    return RelayStatus(
      autoIssue: o.optional('autoIssue', asBool),
      full: o.optional('full', asBool),
      tier: o.optional('tier', RelayTier.fromJson),
      keyStatus: o.optional('keyStatus', RelayStatusKeyStatus.fromJson),
      remainingBytes: o.optional('remainingBytes', asInt),
      renewsAt: o.optional('renewsAt', asInt),
      enabled: o.required('enabled', asBool),
      url: o.optional('url', asString),
      state: o.optional('state', RelayStatusState.fromJson),
      reason: o.optional('reason', RelayStatusReason.fromJson),
    );
  }

  final bool? autoIssue;
  final bool? full;
  final RelayTier? tier;
  final RelayStatusKeyStatus? keyStatus;
  final int? remainingBytes;
  final int? renewsAt;
  final bool enabled;
  final String? url;
  final RelayStatusState? state;
  final RelayStatusReason? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RelayStatus',
    'autoIssue': ?autoIssue,
    'full': ?full,
    if (tier case final v?) 'tier': v.value,
    if (keyStatus case final v?) 'keyStatus': v.value,
    'remainingBytes': ?remainingBytes,
    'renewsAt': ?renewsAt,
    'enabled': enabled,
    'url': ?url,
    if (state case final v?) 'state': v.value,
    if (reason case final v?) 'reason': v.value,
  };
}

enum RelayStatusKeyStatus {
  valid('valid'),
  disabled('disabled'),
  exhausted('exhausted'),
  invalid('invalid');

  const RelayStatusKeyStatus(this.value);
  factory RelayStatusKeyStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum RelayStatusState {
  connecting('connecting'),
  online('online'),
  stopped('stopped');

  const RelayStatusState(this.value);
  factory RelayStatusState.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum RelayStatusReason {
  unauthorized('unauthorized'),
  routeDenied('routeDenied'),
  unsupportedVersion('unsupportedVersion'),
  replaced('replaced');

  const RelayStatusReason(this.value);
  factory RelayStatusReason.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class RelayKeyBackup implements CommandResult {
  const RelayKeyBackup({required this.url, required this.accessToken});

  factory RelayKeyBackup.fromJson(Object? json) {
    final o = JsonObject(json, 'RelayKeyBackup');
    return RelayKeyBackup(
      url: o.required('url', asString),
      accessToken: o.required('accessToken', asString),
    );
  }

  final String url;
  final String accessToken;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RelayKeyBackup',
    'url': url,
    'accessToken': accessToken,
  };
}

/// answer 是候选地址已收集齐的完整 SDP。
final class DirectChannelAnswer implements CommandResult {
  const DirectChannelAnswer({required this.answer});

  factory DirectChannelAnswer.fromJson(Object? json) {
    final o = JsonObject(json, 'DirectChannelAnswer');
    return DirectChannelAnswer(
      answer: o.required('answer', asString),
    );
  }

  final String answer;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DirectChannelAnswer',
    'answer': answer,
  };
}

/// 没有安装 App 时省略 app。没有对应的更新记录时省略 update。
final class UpdateStatus implements CommandResult {
  const UpdateStatus({required this.daemon, this.app, this.update});

  factory UpdateStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'UpdateStatus');
    return UpdateStatus(
      daemon: o.required('daemon', DaemonUpdateInfo.fromJson),
      app: o.optional('app', AppUpdateInfo.fromJson),
      update: o.optional('update', UpdateRecord.fromJson),
    );
  }

  final DaemonUpdateInfo daemon;
  final AppUpdateInfo? app;
  final UpdateRecord? update;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UpdateStatus',
    'daemon': daemon.toJson(),
    if (app case final v?) 'app': v.toJson(),
    if (update case final v?) 'update': v.toJson(),
  };
}

/// blockedReason 只在不能更新时出现，是可扩充的原因码。
final class DaemonUpdateInfo {
  const DaemonUpdateInfo({required this.version, this.install, this.blockedReason});

  factory DaemonUpdateInfo.fromJson(Object? json) {
    final o = JsonObject(json);
    return DaemonUpdateInfo(
      version: o.required('version', asString),
      install: o.optional('install', DaemonUpdateInfoInstall.fromJson),
      blockedReason: o.optional('blockedReason', asString),
    );
  }

  final String version;
  final DaemonUpdateInfoInstall? install;
  final String? blockedReason;

  Map<String, Object?> toJson() => {
    'version': version,
    if (install case final v?) 'install': v.value,
    'blockedReason': ?blockedReason,
  };
}

enum DaemonUpdateInfoInstall {
  app('app'),
  standalone('standalone');

  const DaemonUpdateInfoInstall(this.value);
  factory DaemonUpdateInfoInstall.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// blockedReason 只在不能更新时出现，是可扩充的原因码。
final class AppUpdateInfo {
  const AppUpdateInfo({required this.version, required this.running, this.blockedReason});

  factory AppUpdateInfo.fromJson(Object? json) {
    final o = JsonObject(json);
    return AppUpdateInfo(
      version: o.required('version', asString),
      running: o.required('running', asBool),
      blockedReason: o.optional('blockedReason', asString),
    );
  }

  final String version;
  final bool running;
  final String? blockedReason;

  Map<String, Object?> toJson() => {
    'version': version,
    'running': running,
    'blockedReason': ?blockedReason,
  };
}

/// 进行中只有 phase，结束后只有 result。updatedAt 是最近一次变化的时间，结束后即结束时间。
final class UpdateRecord {
  const UpdateRecord({required this.updateId, required this.component, required this.targetVersion, this.phase, this.downloadedBytes, this.totalBytes, this.result, this.message, required this.updatedAt});

  factory UpdateRecord.fromJson(Object? json) {
    final o = JsonObject(json);
    return UpdateRecord(
      updateId: o.required('updateId', asString),
      component: o.required('component', UpdateComponent.fromJson),
      targetVersion: o.required('targetVersion', asString),
      phase: o.optional('phase', UpdateRecordPhase.fromJson),
      downloadedBytes: o.optional('downloadedBytes', asInt),
      totalBytes: o.optional('totalBytes', asInt),
      result: o.optional('result', UpdateRecordResult.fromJson),
      message: o.optional('message', asString),
      updatedAt: o.required('updatedAt', asInt),
    );
  }

  final String updateId;
  final UpdateComponent component;
  final String targetVersion;
  final UpdateRecordPhase? phase;
  final int? downloadedBytes;
  final int? totalBytes;
  final UpdateRecordResult? result;
  final String? message;
  final int updatedAt;

  Map<String, Object?> toJson() => {
    'updateId': updateId,
    'component': component.value,
    'targetVersion': targetVersion,
    if (phase case final v?) 'phase': v.value,
    'downloadedBytes': ?downloadedBytes,
    'totalBytes': ?totalBytes,
    if (result case final v?) 'result': v.value,
    'message': ?message,
    'updatedAt': updatedAt,
  };
}

enum UpdateRecordPhase {
  downloading('downloading'),
  installing('installing'),
  restarting('restarting');

  const UpdateRecordPhase(this.value);
  factory UpdateRecordPhase.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum UpdateRecordResult {
  succeeded('succeeded'),
  upToDate('upToDate'),
  busy('busy'),
  downloadFailed('downloadFailed'),
  verificationFailed('verificationFailed'),
  rolledBack('rolledBack'),
  confirmationRequired('confirmationRequired'),
  failed('failed');

  const UpdateRecordResult(this.value);
  factory UpdateRecordResult.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PairingOfferResult implements CommandResult {
  const PairingOfferResult({required this.link, required this.expiresAt});

  factory PairingOfferResult.fromJson(Object? json) {
    final o = JsonObject(json, 'PairingOfferResult');
    return PairingOfferResult(
      link: o.required('link', asString),
      expiresAt: o.required('expiresAt', asInt),
    );
  }

  final String link;
  final int expiresAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PairingOfferResult',
    'link': link,
    'expiresAt': expiresAt,
  };
}

final class ListTrustedClientsResult implements CommandResult {
  const ListTrustedClientsResult({required this.clients});

  factory ListTrustedClientsResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListTrustedClientsResult');
    return ListTrustedClientsResult(
      clients: o.required('clients', listOf(TrustedClient.fromJson)),
    );
  }

  final List<TrustedClient> clients;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListTrustedClientsResult',
    'clients': [for (final e in clients) e.toJson()],
  };
}

final class TrustedClient {
  const TrustedClient({required this.clientId, required this.name, required this.publicKey, required this.pairedAt});

  factory TrustedClient.fromJson(Object? json) {
    final o = JsonObject(json);
    return TrustedClient(
      clientId: o.required('clientId', asString),
      name: o.required('name', asString),
      publicKey: o.required('publicKey', asString),
      pairedAt: o.required('pairedAt', asInt),
    );
  }

  final String clientId;
  final String name;
  final String publicKey;
  final int pairedAt;

  Map<String, Object?> toJson() => {
    'clientId': clientId,
    'name': name,
    'publicKey': publicKey,
    'pairedAt': pairedAt,
  };
}

final class ListProjectsResult implements CommandResult {
  const ListProjectsResult({required this.projects});

  factory ListProjectsResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListProjectsResult');
    return ListProjectsResult(
      projects: o.required('projects', listOf(Project.fromJson)),
    );
  }

  final List<Project> projects;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListProjectsResult',
    'projects': [for (final e in projects) e.toJson()],
  };
}

final class Project implements CommandResult, Entity {
  const Project({this.kind, required this.id, required this.deviceId, required this.name, this.icon, this.avatar, this.avatarSource, this.avatarShape, this.letterColor, this.imageBackground, this.color, required this.path, this.group, this.pluginIds, this.repository});

  factory Project.fromJson(Object? json) {
    final o = JsonObject(json, 'Project');
    return Project(
      kind: o.optional('kind', ProjectKind.fromJson),
      id: o.required('id', asString),
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
      icon: o.optional('icon', DisplayIcon.fromJson),
      avatar: o.optional('avatar', ProjectAvatar.fromJson),
      avatarSource: o.optional('avatarSource', asString),
      avatarShape: o.optional('avatarShape', ProjectAvatarShape.fromJson),
      letterColor: o.optional('letterColor', ProjectLetterColor.fromJson),
      imageBackground: o.optional('imageBackground', ProjectImageBackground.fromJson),
      color: o.optional('color', asString),
      path: o.required('path', asString),
      group: o.optional('group', SavedGroup.fromJson),
      pluginIds: o.optional('pluginIds', listOf(asString)),
      repository: o.optional('repository', ProjectRepository.fromJson),
    );
  }

  final ProjectKind? kind;
  @override
  final String id;
  final String deviceId;
  final String name;
  final DisplayIcon? icon;
  final ProjectAvatar? avatar;
  /// auto 跟随推荐，initials 固定首字母，其他值来自识别候选。手动头像不带此项。
  final String? avatarSource;
  final ProjectAvatarShape? avatarShape;
  final ProjectLetterColor? letterColor;
  final ProjectImageBackground? imageBackground;
  /// 旧版颜色数据，保留但不显示。
  final String? color;
  final String path;
  final SavedGroup? group;
  /// 对这个项目的所有会话生效的插件。省略时没有。
  final List<String>? pluginIds;
  final ProjectRepository? repository;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Project',
    if (kind case final v?) 'kind': v.value,
    'id': id,
    'deviceId': deviceId,
    'name': name,
    if (icon case final v?) 'icon': v.toJson(),
    if (avatar case final v?) 'avatar': v.toJson(),
    'avatarSource': ?avatarSource,
    if (avatarShape case final v?) 'avatarShape': v.value,
    if (letterColor case final v?) 'letterColor': v.value,
    if (imageBackground case final v?) 'imageBackground': v.value,
    'color': ?color,
    'path': path,
    if (group case final v?) 'group': v.toJson(),
    'pluginIds': ?pluginIds,
    if (repository case final v?) 'repository': v.toJson(),
  };
}

enum ProjectKind {
  project('project'),
  scratch('scratch');

  const ProjectKind(this.value);
  factory ProjectKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 文字或图片头像，与 icon 不会同时存在。
sealed class ProjectAvatar {
  factory ProjectAvatar.fromJson(Object? json) => switch (tagOf(json)) {
    'text' => TextAvatar.fromJson(json),
    'image' => AvatarImage.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class AvatarImage implements ProjectAvatar, Avatar {
  const AvatarImage({required this.id});

  factory AvatarImage.fromJson(Object? json) {
    final o = JsonObject(json, 'image');
    return AvatarImage(
      id: o.required('id', asString),
    );
  }

  /// 图片内容的 SHA-256，换了图片就会变。Super Agent 的用 ReadAvatar 读取，项目的用 ReadProjectAvatar。
  final String id;

  @override
  Map<String, Object?> toJson() => {
    'type': 'image',
    'id': id,
  };
}

final class SavedGroup {
  const SavedGroup({required this.id, required this.name, required this.updatedAt});

  factory SavedGroup.fromJson(Object? json) {
    final o = JsonObject(json);
    return SavedGroup(
      id: o.required('id', asString),
      name: o.required('name', asString),
      updatedAt: o.required('updatedAt', asInt),
    );
  }

  /// 跨电脑的同一个分组用同一个 ID。
  final String id;
  final String name;
  /// 这台电脑设定这个名字的时间。各电脑名字不同时取最新的。
  final int updatedAt;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'updatedAt': updatedAt,
  };
}

final class ProjectRepository {
  const ProjectRepository({required this.id, this.repositoryKey, required this.root, this.branch, required this.worktree});

  factory ProjectRepository.fromJson(Object? json) {
    final o = JsonObject(json);
    return ProjectRepository(
      id: o.required('id', asString),
      repositoryKey: o.optional('repositoryKey', asString),
      root: o.required('root', asString),
      branch: o.optional('branch', asString),
      worktree: o.required('worktree', asBool),
    );
  }

  final String id;
  final String? repositoryKey;
  final String root;
  final String? branch;
  final bool worktree;

  Map<String, Object?> toJson() => {
    'id': id,
    'repositoryKey': ?repositoryKey,
    'root': root,
    'branch': ?branch,
    'worktree': worktree,
  };
}

final class ListDirectoryResult implements CommandResult {
  const ListDirectoryResult({required this.path, this.parent, this.home, this.volumes, required this.directories});

  factory ListDirectoryResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListDirectoryResult');
    return ListDirectoryResult(
      path: o.required('path', asString),
      parent: o.optional('parent', asString),
      home: o.optional('home', asString),
      volumes: o.optional('volumes', listOf(asString)),
      directories: o.required('directories', listOf(DirectoryEntry.fromJson)),
    );
  }

  final String path;
  final String? parent;
  final String? home;
  final List<String>? volumes;
  final List<DirectoryEntry> directories;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListDirectoryResult',
    'path': path,
    'parent': ?parent,
    'home': ?home,
    'volumes': ?volumes,
    'directories': [for (final e in directories) e.toJson()],
  };
}

final class DirectoryEntry {
  const DirectoryEntry({required this.name, required this.path, required this.isGitRepository});

  factory DirectoryEntry.fromJson(Object? json) {
    final o = JsonObject(json);
    return DirectoryEntry(
      name: o.required('name', asString),
      path: o.required('path', asString),
      isGitRepository: o.required('isGitRepository', asBool),
    );
  }

  final String name;
  final String path;
  final bool isGitRepository;

  Map<String, Object?> toJson() => {
    'name': name,
    'path': path,
    'isGitRepository': isGitRepository,
  };
}

final class ProjectPreview implements CommandResult {
  const ProjectPreview({required this.project, required this.existing, required this.candidates});

  factory ProjectPreview.fromJson(Object? json) {
    final o = JsonObject(json, 'ProjectPreview');
    return ProjectPreview(
      project: o.required('project', Project.fromJson),
      existing: o.required('existing', asBool),
      candidates: o.required('candidates', listOf(ProjectAvatarCandidate.fromJson)),
    );
  }

  final Project project;
  final bool existing;
  final List<ProjectAvatarCandidate> candidates;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ProjectPreview',
    'project': project.toJson(),
    'existing': existing,
    'candidates': [for (final e in candidates) e.toJson()],
  };
}

final class ProjectAvatarCandidate {
  const ProjectAvatarCandidate({required this.source, this.icon, this.image});

  factory ProjectAvatarCandidate.fromJson(Object? json) {
    final o = JsonObject(json);
    return ProjectAvatarCandidate(
      source: o.required('source', asString),
      icon: o.optional('icon', BuiltinIcon.fromJson),
      image: o.optional('image', AvatarData.fromJson),
    );
  }

  final String source;
  final BuiltinIcon? icon;
  final AvatarData? image;

  Map<String, Object?> toJson() => {
    'source': source,
    if (icon case final v?) 'icon': v.toJson(),
    if (image case final v?) 'image': v.toJson(),
  };
}

final class AvatarData implements CommandResult {
  const AvatarData({required this.id, required this.mimeType, required this.data});

  factory AvatarData.fromJson(Object? json) {
    final o = JsonObject(json, 'AvatarData');
    return AvatarData(
      id: o.required('id', asString),
      mimeType: o.required('mimeType', AvatarDataMimeType.fromJson),
      data: o.required('data', asString),
    );
  }

  final String id;
  final AvatarDataMimeType mimeType;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AvatarData',
    'id': id,
    'mimeType': mimeType.value,
    'data': data,
  };
}

enum AvatarDataMimeType {
  imagePng('image/png'),
  imageJpeg('image/jpeg'),
  imageWebp('image/webp');

  const AvatarDataMimeType(this.value);
  factory AvatarDataMimeType.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ListRuntimesResult implements CommandResult {
  const ListRuntimesResult({required this.runtimes});

  factory ListRuntimesResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListRuntimesResult');
    return ListRuntimesResult(
      runtimes: o.required('runtimes', listOf(Runtime.fromJson)),
    );
  }

  final List<Runtime> runtimes;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListRuntimesResult',
    'runtimes': [for (final e in runtimes) e.toJson()],
  };
}

final class Runtime implements CommandResult, Entity {
  const Runtime({required this.id, required this.deviceId, required this.harness, required this.accountId, this.discoveryStatus, this.cliVersion, this.quota, this.discoveryError, required this.models, this.defaultModelId, this.favoriteModelIds, required this.capabilities});

  factory Runtime.fromJson(Object? json) {
    final o = JsonObject(json, 'Runtime');
    return Runtime(
      id: o.required('id', asString),
      deviceId: o.required('deviceId', asString),
      harness: o.required('harness', asString),
      accountId: o.required('accountId', asString),
      discoveryStatus: o.optional('discoveryStatus', RuntimeDiscoveryStatus.fromJson),
      cliVersion: o.optional('cliVersion', asString),
      quota: o.optional('quota', QuotaSnapshot.fromJson),
      discoveryError: o.optional('discoveryError', asString),
      models: o.required('models', listOf(RuntimeModel.fromJson)),
      defaultModelId: o.optional('defaultModelId', asString),
      favoriteModelIds: o.optional('favoriteModelIds', listOf(asString)),
      capabilities: o.required('capabilities', RuntimeCapabilities.fromJson),
    );
  }

  @override
  final String id;
  final String deviceId;
  final String harness;
  final String accountId;
  final RuntimeDiscoveryStatus? discoveryStatus;
  final String? cliVersion;
  final QuotaSnapshot? quota;
  final String? discoveryError;
  final List<RuntimeModel> models;
  /// 不选模型时使用的模型，是 models 中某一项的 id。读不到时省略。
  final String? defaultModelId;
  /// 用户设为常用的模型。可能含有已经不在 models 中的 id，没设过时省略。
  final List<String>? favoriteModelIds;
  final RuntimeCapabilities capabilities;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Runtime',
    'id': id,
    'deviceId': deviceId,
    'harness': harness,
    'accountId': accountId,
    if (discoveryStatus case final v?) 'discoveryStatus': v.value,
    'cliVersion': ?cliVersion,
    if (quota case final v?) 'quota': v.toJson(),
    'discoveryError': ?discoveryError,
    'models': [for (final e in models) e.toJson()],
    'defaultModelId': ?defaultModelId,
    'favoriteModelIds': ?favoriteModelIds,
    'capabilities': capabilities.toJson(),
  };
}

enum RuntimeDiscoveryStatus {
  discovering('discovering'),
  ready('ready'),
  failed('failed'),
  notInstalled('not-installed'),
  notLoggedIn('not-logged-in');

  const RuntimeDiscoveryStatus(this.value);
  factory RuntimeDiscoveryStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class QuotaSnapshot {
  const QuotaSnapshot({required this.windows});

  factory QuotaSnapshot.fromJson(Object? json) {
    final o = JsonObject(json);
    return QuotaSnapshot(
      windows: o.required('windows', listOf(QuotaWindow.fromJson)),
    );
  }

  final List<QuotaWindow> windows;

  Map<String, Object?> toJson() => {
    'windows': [for (final e in windows) e.toJson()],
  };
}

final class QuotaWindow {
  const QuotaWindow({required this.id, required this.label, this.durationMinutes, this.usedRatio, this.remaining, this.unit, this.resetsAt, required this.source, required this.updatedAt});

  factory QuotaWindow.fromJson(Object? json) {
    final o = JsonObject(json);
    return QuotaWindow(
      id: o.required('id', asString),
      label: o.required('label', asString),
      durationMinutes: o.optional('durationMinutes', asInt),
      usedRatio: o.optional('usedRatio', asNum),
      remaining: o.optional('remaining', asNum),
      unit: o.optional('unit', asString),
      resetsAt: o.optional('resetsAt', asInt),
      source: o.required('source', QuotaWindowSource.fromJson),
      updatedAt: o.required('updatedAt', asInt),
    );
  }

  final String id;
  final String label;
  final int? durationMinutes;
  final num? usedRatio;
  final num? remaining;
  final String? unit;
  final int? resetsAt;
  final QuotaWindowSource source;
  final int updatedAt;

  Map<String, Object?> toJson() => {
    'id': id,
    'label': label,
    'durationMinutes': ?durationMinutes,
    'usedRatio': ?usedRatio,
    'remaining': ?remaining,
    'unit': ?unit,
    'resetsAt': ?resetsAt,
    'source': source.value,
    'updatedAt': updatedAt,
  };
}

enum QuotaWindowSource {
  response('response'),
  query('query');

  const QuotaWindowSource(this.value);
  factory QuotaWindowSource.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class RuntimeModel {
  const RuntimeModel({required this.id, required this.label, required this.optionDescriptors});

  factory RuntimeModel.fromJson(Object? json) {
    final o = JsonObject(json);
    return RuntimeModel(
      id: o.required('id', asString),
      label: o.required('label', asString),
      optionDescriptors: o.required('optionDescriptors', listOf(ModelOptionDescriptor.fromJson)),
    );
  }

  final String id;
  final String label;
  final List<ModelOptionDescriptor> optionDescriptors;

  Map<String, Object?> toJson() => {
    'id': id,
    'label': label,
    'optionDescriptors': [for (final e in optionDescriptors) e.toJson()],
  };
}

sealed class ModelOptionDescriptor {
  factory ModelOptionDescriptor.fromJson(Object? json) => switch (tagOf(json)) {
    'select' => SelectOptionDescriptor.fromJson(json),
    'boolean' => BooleanOptionDescriptor.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get id;
  String get label;
  Map<String, Object?> toJson();
}

final class SelectOptionDescriptor implements ModelOptionDescriptor {
  const SelectOptionDescriptor({required this.id, required this.label, required this.options, this.defaultValue});

  factory SelectOptionDescriptor.fromJson(Object? json) {
    final o = JsonObject(json, 'select');
    return SelectOptionDescriptor(
      id: o.required('id', asString),
      label: o.required('label', asString),
      options: o.required('options', listOf(ModelOptionChoice.fromJson)),
      defaultValue: o.optional('defaultValue', asString),
    );
  }

  @override
  final String id;
  @override
  final String label;
  final List<ModelOptionChoice> options;
  final String? defaultValue;

  @override
  Map<String, Object?> toJson() => {
    'type': 'select',
    'id': id,
    'label': label,
    'options': [for (final e in options) e.toJson()],
    'defaultValue': ?defaultValue,
  };
}

final class ModelOptionChoice {
  const ModelOptionChoice({required this.id, required this.label});

  factory ModelOptionChoice.fromJson(Object? json) {
    final o = JsonObject(json);
    return ModelOptionChoice(
      id: o.required('id', asString),
      label: o.required('label', asString),
    );
  }

  final String id;
  final String label;

  Map<String, Object?> toJson() => {
    'id': id,
    'label': label,
  };
}

final class BooleanOptionDescriptor implements ModelOptionDescriptor {
  const BooleanOptionDescriptor({required this.id, required this.label, this.defaultValue});

  factory BooleanOptionDescriptor.fromJson(Object? json) {
    final o = JsonObject(json, 'boolean');
    return BooleanOptionDescriptor(
      id: o.required('id', asString),
      label: o.required('label', asString),
      defaultValue: o.optional('defaultValue', asBool),
    );
  }

  @override
  final String id;
  @override
  final String label;
  final bool? defaultValue;

  @override
  Map<String, Object?> toJson() => {
    'type': 'boolean',
    'id': id,
    'label': label,
    'defaultValue': ?defaultValue,
  };
}

final class RuntimeCapabilities {
  const RuntimeCapabilities({required this.resume, required this.steer, required this.sessionMcp, required this.disableBuiltinTools, required this.nativeRemoteExec, required this.permissionRequest, required this.subSessions, required this.usageReport, this.quotaReport, this.refreshQuota, this.checkCliUpdate, this.updateCli, required this.reasoning, required this.plan, required this.planMode, required this.subagents, required this.fork, required this.contextCompaction, required this.imageInput, this.defaultPermissionMode, required this.permissionModes});

  factory RuntimeCapabilities.fromJson(Object? json) {
    final o = JsonObject(json);
    return RuntimeCapabilities(
      resume: o.required('resume', asBool),
      steer: o.required('steer', asBool),
      sessionMcp: o.required('sessionMcp', asBool),
      disableBuiltinTools: o.required('disableBuiltinTools', asBool),
      nativeRemoteExec: o.required('nativeRemoteExec', asBool),
      permissionRequest: o.required('permissionRequest', asBool),
      subSessions: o.required('subSessions', asBool),
      usageReport: o.required('usageReport', asBool),
      quotaReport: o.optional('quotaReport', asBool),
      refreshQuota: o.optional('refreshQuota', asBool),
      checkCliUpdate: o.optional('checkCliUpdate', asBool),
      updateCli: o.optional('updateCli', asBool),
      reasoning: o.required('reasoning', asBool),
      plan: o.required('plan', asBool),
      planMode: o.required('planMode', asBool),
      subagents: o.required('subagents', asBool),
      fork: o.required('fork', asBool),
      contextCompaction: o.required('contextCompaction', asBool),
      imageInput: o.required('imageInput', asBool),
      defaultPermissionMode: o.optional('defaultPermissionMode', PermissionMode.fromJson),
      permissionModes: o.required('permissionModes', listOf(PermissionMode.fromJson)),
    );
  }

  final bool resume;
  final bool steer;
  final bool sessionMcp;
  final bool disableBuiltinTools;
  final bool nativeRemoteExec;
  final bool permissionRequest;
  final bool subSessions;
  final bool usageReport;
  final bool? quotaReport;
  final bool? refreshQuota;
  final bool? checkCliUpdate;
  final bool? updateCli;
  final bool reasoning;
  final bool plan;
  final bool planMode;
  final bool subagents;
  final bool fork;
  final bool contextCompaction;
  final bool imageInput;
  final PermissionMode? defaultPermissionMode;
  final List<PermissionMode> permissionModes;

  Map<String, Object?> toJson() => {
    'resume': resume,
    'steer': steer,
    'sessionMcp': sessionMcp,
    'disableBuiltinTools': disableBuiltinTools,
    'nativeRemoteExec': nativeRemoteExec,
    'permissionRequest': permissionRequest,
    'subSessions': subSessions,
    'usageReport': usageReport,
    'quotaReport': ?quotaReport,
    'refreshQuota': ?refreshQuota,
    'checkCliUpdate': ?checkCliUpdate,
    'updateCli': ?updateCli,
    'reasoning': reasoning,
    'plan': plan,
    'planMode': planMode,
    'subagents': subagents,
    'fork': fork,
    'contextCompaction': contextCompaction,
    'imageInput': imageInput,
    if (defaultPermissionMode case final v?) 'defaultPermissionMode': v.value,
    'permissionModes': [for (final e in permissionModes) e.value],
  };
}

final class RuntimeUpdateInfo implements CommandResult {
  const RuntimeUpdateInfo({required this.runtimeId, required this.currentVersion, required this.latestVersion, required this.canUpdate, required this.method, this.instructions});

  factory RuntimeUpdateInfo.fromJson(Object? json) {
    final o = JsonObject(json, 'RuntimeUpdateInfo');
    return RuntimeUpdateInfo(
      runtimeId: o.required('runtimeId', asString),
      currentVersion: o.required('currentVersion', asString),
      latestVersion: o.required('latestVersion', asString),
      canUpdate: o.required('canUpdate', asBool),
      method: o.required('method', RuntimeUpdateInfoMethod.fromJson),
      instructions: o.optional('instructions', asString),
    );
  }

  final String runtimeId;
  final String currentVersion;
  final String latestVersion;
  final bool canUpdate;
  final RuntimeUpdateInfoMethod method;
  final String? instructions;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RuntimeUpdateInfo',
    'runtimeId': runtimeId,
    'currentVersion': currentVersion,
    'latestVersion': latestVersion,
    'canUpdate': canUpdate,
    'method': method.value,
    'instructions': ?instructions,
  };
}

enum RuntimeUpdateInfoMethod {
  native('native'),
  manual('manual');

  const RuntimeUpdateInfoMethod(this.value);
  factory RuntimeUpdateInfoMethod.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ListSessionsResult implements CommandResult {
  const ListSessionsResult({required this.sessions, this.truncated, this.activities});

  factory ListSessionsResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListSessionsResult');
    return ListSessionsResult(
      sessions: o.required('sessions', listOf(Session.fromJson)),
      truncated: o.optional('truncated', asBool),
      activities: o.optional('activities', listOf(ActivitySummary.fromJson)),
    );
  }

  final List<Session> sessions;
  /// 跨电脑读取时只给出最近的会话。
  final bool? truncated;
  /// sessions 里每个会话的活动摘要，协商 sessionActivity 后才有。
  final List<ActivitySummary>? activities;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListSessionsResult',
    'sessions': [for (final e in sessions) e.toJson()],
    'truncated': ?truncated,
    if (activities case final v?) 'activities': [for (final e in v) e.toJson()],
  };
}

final class Session implements CommandResult, Entity {
  const Session({required this.id, required this.projectId, required this.runtimeId, this.title, this.importedRunId, this.titleSource, required this.kind, required this.readOnly, required this.canDelegate, this.unattended, this.backgroundTasks, this.background, this.archived, this.pinned, this.pin, this.snoozedUntil, this.readSeq, this.group, this.remote, this.plugins, this.superAgentSettings, this.topicOf, this.parentSessionId, this.parentItemId, this.delegatedFrom, this.partner, this.forkedFrom, required this.config, this.workspaceNotices, this.workspaceId, this.workspace, this.createdAt, this.updatedAt});

  factory Session.fromJson(Object? json) {
    final o = JsonObject(json, 'Session');
    return Session(
      id: o.required('id', asString),
      projectId: o.required('projectId', asString),
      runtimeId: o.required('runtimeId', asString),
      title: o.optional('title', asString),
      importedRunId: o.optional('importedRunId', asString),
      titleSource: o.optional('titleSource', SessionTitleSource.fromJson),
      kind: o.required('kind', SessionKind.fromJson),
      readOnly: o.required('readOnly', asBool),
      canDelegate: o.required('canDelegate', asBool),
      unattended: o.optional('unattended', asBool),
      backgroundTasks: o.optional('backgroundTasks', listOf(BackgroundTask.fromJson)),
      background: o.optional('background', asBool),
      archived: o.optional('archived', asBool),
      pinned: o.optional('pinned', asBool),
      pin: o.optional('pin', SessionPin.fromJson),
      snoozedUntil: o.optional('snoozedUntil', asInt),
      readSeq: o.optional('readSeq', asInt),
      group: o.optional('group', SavedGroup.fromJson),
      remote: o.optional('remote', RemoteTarget.fromJson),
      plugins: o.optional('plugins', listOf(SessionPlugin.fromJson)),
      superAgentSettings: o.optional('superAgentSettings', SuperAgentSettings.fromJson),
      topicOf: o.optional('topicOf', asString),
      parentSessionId: o.optional('parentSessionId', asString),
      parentItemId: o.optional('parentItemId', asString),
      delegatedFrom: o.optional('delegatedFrom', DelegatedFrom.fromJson),
      partner: o.optional('partner', SessionPartner.fromJson),
      forkedFrom: o.optional('forkedFrom', ForkedFrom.fromJson),
      config: o.required('config', SessionConfig.fromJson),
      workspaceNotices: o.optional('workspaceNotices', listOf(WorkspaceNotice.fromJson)),
      workspaceId: o.optional('workspaceId', asString),
      workspace: o.optional('workspace', SessionWorkspace.fromJson),
      createdAt: o.optional('createdAt', asInt),
      updatedAt: o.optional('updatedAt', asInt),
    );
  }

  @override
  final String id;
  final String projectId;
  final String runtimeId;
  final String? title;
  /// 导入的历史 Run。属于它的轮次视为已读，不通知。
  final String? importedRunId;
  final SessionTitleSource? titleSource;
  final SessionKind kind;
  final bool readOnly;
  final bool canDelegate;
  final bool? unattended;
  final List<BackgroundTask>? backgroundTasks;
  /// 原生后台工作仍在运行，缺省为否。
  final bool? background;
  final bool? archived;
  /// 是否全局置顶。
  final bool? pinned;
  final SessionPin? pin;
  /// 稍后提醒的时间，Unix 毫秒。到时间后仍保留，直到取消。
  final int? snoozedUntil;
  /// 用户已读到的 TurnEnded 会话事件序号，缺省时沿用客户端本机记录。
  final int? readSeq;
  final SavedGroup? group;
  final RemoteTarget? remote;
  final List<SessionPlugin>? plugins;
  final SuperAgentSettings? superAgentSettings;
  /// 这个会话是话题，值为所属 Super Agent 的会话 ID。
  final String? topicOf;
  final String? parentSessionId;
  final String? parentItemId;
  final DelegatedFrom? delegatedFrom;
  final SessionPartner? partner;
  final ForkedFrom? forkedFrom;
  final SessionConfig config;
  final List<WorkspaceNotice>? workspaceNotices;
  final String? workspaceId;
  final SessionWorkspace? workspace;
  final int? createdAt;
  final int? updatedAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Session',
    'id': id,
    'projectId': projectId,
    'runtimeId': runtimeId,
    'title': ?title,
    'importedRunId': ?importedRunId,
    if (titleSource case final v?) 'titleSource': v.value,
    'kind': kind.value,
    'readOnly': readOnly,
    'canDelegate': canDelegate,
    'unattended': ?unattended,
    if (backgroundTasks case final v?) 'backgroundTasks': [for (final e in v) e.toJson()],
    'background': ?background,
    'archived': ?archived,
    'pinned': ?pinned,
    if (pin case final v?) 'pin': v.toJson(),
    'snoozedUntil': ?snoozedUntil,
    'readSeq': ?readSeq,
    if (group case final v?) 'group': v.toJson(),
    if (remote case final v?) 'remote': v.toJson(),
    if (plugins case final v?) 'plugins': [for (final e in v) e.toJson()],
    if (superAgentSettings case final v?) 'superAgentSettings': v.toJson(),
    'topicOf': ?topicOf,
    'parentSessionId': ?parentSessionId,
    'parentItemId': ?parentItemId,
    if (delegatedFrom case final v?) 'delegatedFrom': v.toJson(),
    if (partner case final v?) 'partner': v.toJson(),
    if (forkedFrom case final v?) 'forkedFrom': v.toJson(),
    'config': config.toJson(),
    if (workspaceNotices case final v?) 'workspaceNotices': [for (final e in v) e.toJson()],
    'workspaceId': ?workspaceId,
    if (workspace case final v?) 'workspace': v.toJson(),
    'createdAt': ?createdAt,
    'updatedAt': ?updatedAt,
  };
}

enum SessionTitleSource {
  prompt('prompt'),
  generated('generated'),
  user('user'),
  delegation('delegation');

  const SessionTitleSource(this.value);
  factory SessionTitleSource.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum SessionKind {
  main('main'),
  subagent('subagent');

  const SessionKind(this.value);
  factory SessionKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class BackgroundTask {
  const BackgroundTask({required this.id, required this.kind, required this.name, required this.startedAt, required this.stoppable, this.command, this.childRoute, this.childSessionId});

  factory BackgroundTask.fromJson(Object? json) {
    final o = JsonObject(json);
    return BackgroundTask(
      id: o.required('id', asString),
      kind: o.required('kind', BackgroundTaskKind.fromJson),
      name: o.required('name', asString),
      startedAt: o.required('startedAt', asInt),
      stoppable: o.required('stoppable', asBool),
      command: o.optional('command', asString),
      childRoute: o.optional('childRoute', asString),
      childSessionId: o.optional('childSessionId', asString),
    );
  }

  final String id;
  final BackgroundTaskKind kind;
  final String name;
  final int startedAt;
  final bool stoppable;
  final String? command;
  /// 仅用于远程 Run，关联 ChildStarted.id，由发起端换为 childSessionId。
  final String? childRoute;
  final String? childSessionId;

  Map<String, Object?> toJson() => {
    'id': id,
    'kind': kind.value,
    'name': name,
    'startedAt': startedAt,
    'stoppable': stoppable,
    'command': ?command,
    'childRoute': ?childRoute,
    'childSessionId': ?childSessionId,
  };
}

enum BackgroundTaskKind {
  command('command'),
  subagent('subagent'),
  watch('watch'),
  other('other');

  const BackgroundTaskKind(this.value);
  factory BackgroundTaskKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class SessionPin {
  const SessionPin({required this.scope, required this.at});

  factory SessionPin.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionPin(
      scope: o.required('scope', PinScope.fromJson),
      at: o.required('at', asInt),
    );
  }

  final PinScope scope;
  /// 设为这种置顶的时间。
  final int at;

  Map<String, Object?> toJson() => {
    'scope': scope.value,
    'at': at,
  };
}

final class SuperAgentSettings {
  const SuperAgentSettings({this.agentApproval, this.roleInstructions, this.avatar});

  factory SuperAgentSettings.fromJson(Object? json) {
    final o = JsonObject(json);
    return SuperAgentSettings(
      agentApproval: o.optional('agentApproval', asBool),
      roleInstructions: o.optional('roleInstructions', asString),
      avatar: o.optional('avatar', Avatar.fromJson),
    );
  }

  final bool? agentApproval;
  final String? roleInstructions;
  final Avatar? avatar;

  Map<String, Object?> toJson() => {
    'agentApproval': ?agentApproval,
    'roleInstructions': ?roleInstructions,
    if (avatar case final v?) 'avatar': v.toJson(),
  };
}

sealed class Avatar {
  factory Avatar.fromJson(Object? json) => switch (tagOf(json)) {
    'builtin' => BuiltinIcon.fromJson(json),
    'image' => AvatarImage.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class DelegatedFrom {
  const DelegatedFrom({this.authorizedMode, required this.sessionId, required this.delegationId, this.deviceId, this.peerId, this.submitResult});

  factory DelegatedFrom.fromJson(Object? json) {
    final o = JsonObject(json);
    return DelegatedFrom(
      authorizedMode: o.optional('authorizedMode', DelegationPermissionMode.fromJson),
      sessionId: o.required('sessionId', asString),
      delegationId: o.required('delegationId', asString),
      deviceId: o.optional('deviceId', asString),
      peerId: o.optional('peerId', asString),
      submitResult: o.optional('submitResult', asBool),
    );
  }

  final DelegationPermissionMode? authorizedMode;
  final String sessionId;
  final String delegationId;
  final String? deviceId;
  final String? peerId;
  final bool? submitResult;

  Map<String, Object?> toJson() => {
    if (authorizedMode case final v?) 'authorizedMode': v.value,
    'sessionId': sessionId,
    'delegationId': delegationId,
    'deviceId': ?deviceId,
    'peerId': ?peerId,
    'submitResult': ?submitResult,
  };
}

/// 派出这个会话时的搭档快照。
final class SessionPartner {
  const SessionPartner({required this.id, required this.name, this.instructions});

  factory SessionPartner.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionPartner(
      id: o.required('id', asString),
      name: o.required('name', asString),
      instructions: o.optional('instructions', asString),
    );
  }

  final String id;
  final String name;
  final String? instructions;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'instructions': ?instructions,
  };
}

final class ForkedFrom {
  const ForkedFrom({required this.sessionId, required this.at, required this.throughSeq, required this.method, this.cache, required this.replayedTokens, this.replayBudgetTokens});

  factory ForkedFrom.fromJson(Object? json) {
    final o = JsonObject(json);
    return ForkedFrom(
      sessionId: o.required('sessionId', asString),
      at: o.required('at', ForkPoint.fromJson),
      throughSeq: o.required('throughSeq', asInt),
      method: o.required('method', ForkedFromMethod.fromJson),
      cache: o.optional('cache', ForkCache.fromJson),
      replayedTokens: o.required('replayedTokens', asInt),
      replayBudgetTokens: o.optional('replayBudgetTokens', asInt),
    );
  }

  final String sessionId;
  final ForkPoint at;
  final int throughSeq;
  final ForkedFromMethod method;
  final ForkCache? cache;
  final int replayedTokens;
  final int? replayBudgetTokens;

  Map<String, Object?> toJson() => {
    'sessionId': sessionId,
    'at': at.toJson(),
    'throughSeq': throughSeq,
    'method': method.value,
    if (cache case final v?) 'cache': v.toJson(),
    'replayedTokens': replayedTokens,
    'replayBudgetTokens': ?replayBudgetTokens,
  };
}

enum ForkedFromMethod {
  native('native'),
  replay('replay');

  const ForkedFromMethod(this.value);
  factory ForkedFromMethod.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 原生分叉截点内的主线请求时间与缓存时长，仅用于估算。
final class ForkCache {
  const ForkCache({required this.lastRequestAt, this.cacheTtlSeconds});

  factory ForkCache.fromJson(Object? json) {
    final o = JsonObject(json);
    return ForkCache(
      lastRequestAt: o.required('lastRequestAt', asInt),
      cacheTtlSeconds: o.optional('cacheTtlSeconds', asInt),
    );
  }

  final int lastRequestAt;
  final int? cacheTtlSeconds;

  Map<String, Object?> toJson() => {
    'lastRequestAt': lastRequestAt,
    'cacheTtlSeconds': ?cacheTtlSeconds,
  };
}

final class WorkspaceNotice {
  const WorkspaceNotice({required this.path, required this.reason});

  factory WorkspaceNotice.fromJson(Object? json) {
    final o = JsonObject(json);
    return WorkspaceNotice(
      path: o.required('path', asString),
      reason: o.required('reason', WorkspaceNoticeReason.fromJson),
    );
  }

  final String path;
  final WorkspaceNoticeReason reason;

  Map<String, Object?> toJson() => {
    'path': path,
    'reason': reason.value,
  };
}

enum WorkspaceNoticeReason {
  changes('changes'),
  unbranched('unbranched'),
  shared('shared'),
  unavailable('unavailable'),
  missing('missing');

  const WorkspaceNoticeReason(this.value);
  factory WorkspaceNoticeReason.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class SessionWorkspace {
  const SessionWorkspace({required this.path, this.branch, this.worktree});

  factory SessionWorkspace.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionWorkspace(
      path: o.required('path', asString),
      branch: o.optional('branch', asString),
      worktree: o.optional('worktree', asBool),
    );
  }

  final String path;
  final String? branch;
  final bool? worktree;

  Map<String, Object?> toJson() => {
    'path': path,
    'branch': ?branch,
    'worktree': ?worktree,
  };
}

/// 会话列表和角标用的活动摘要。status 是最近一轮的状态，还没有轮次，或最近一轮是导入的历史时省略。
final class ActivitySummary {
  const ActivitySummary({required this.sessionId, this.status, this.endedSeq, this.delegating, this.lastRequestAt, this.cacheTtlSeconds, this.requestModel, required this.waitingCount, this.updatedAt, this.text});

  factory ActivitySummary.fromJson(Object? json) {
    final o = JsonObject(json);
    return ActivitySummary(
      sessionId: o.required('sessionId', asString),
      status: o.optional('status', ExecutionStatus.fromJson),
      endedSeq: o.optional('endedSeq', asInt),
      delegating: o.optional('delegating', asBool),
      lastRequestAt: o.optional('lastRequestAt', asInt),
      cacheTtlSeconds: o.optional('cacheTtlSeconds', asInt),
      requestModel: o.optional('requestModel', asString),
      waitingCount: o.required('waitingCount', asInt),
      updatedAt: o.optional('updatedAt', asInt),
      text: o.optional('text', asString),
    );
  }

  final String sessionId;
  final ExecutionStatus? status;
  /// 最近一轮的 TurnEnded 会话事件序号。没有轮次、导入历史或运行中时省略。
  final int? endedSeq;
  /// 本对话派出的任务仍在后台工作。
  final bool? delegating;
  final int? lastRequestAt;
  final int? cacheTtlSeconds;
  final String? requestModel;
  /// 这个会话里等用户处理的条目数，不含下级会话。
  final int waitingCount;
  /// 与 Session.updatedAt 相同，旧数据没有。
  final int? updatedAt;
  /// Super Agent 等用户决定的事，没有时是正在做什么、最近一条回复的开头或出错原因。单行纯文本。
  final String? text;

  Map<String, Object?> toJson() => {
    'sessionId': sessionId,
    if (status case final v?) 'status': v.value,
    'endedSeq': ?endedSeq,
    'delegating': ?delegating,
    'lastRequestAt': ?lastRequestAt,
    'cacheTtlSeconds': ?cacheTtlSeconds,
    'requestModel': ?requestModel,
    'waitingCount': waitingCount,
    'updatedAt': ?updatedAt,
    'text': ?text,
  };
}

final class ListWorktreeBranchesResult implements CommandResult {
  const ListWorktreeBranchesResult({required this.branches, this.current});

  factory ListWorktreeBranchesResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListWorktreeBranchesResult');
    return ListWorktreeBranchesResult(
      branches: o.required('branches', listOf(asString)),
      current: o.optional('current', asString),
    );
  }

  final List<String> branches;
  final String? current;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListWorktreeBranchesResult',
    'branches': branches,
    'current': ?current,
  };
}

final class ListImportableSessionsResult implements CommandResult {
  const ListImportableSessionsResult({required this.sessions, required this.failedRuntimeIds});

  factory ListImportableSessionsResult.fromJson(Object? json) {
    final o = JsonObject(json, 'ListImportableSessionsResult');
    return ListImportableSessionsResult(
      sessions: o.required('sessions', listOf(ImportableSession.fromJson)),
      failedRuntimeIds: o.required('failedRuntimeIds', listOf(asString)),
    );
  }

  final List<ImportableSession> sessions;
  final List<String> failedRuntimeIds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListImportableSessionsResult',
    'sessions': [for (final e in sessions) e.toJson()],
    'failedRuntimeIds': failedRuntimeIds,
  };
}

final class ImportableSession {
  const ImportableSession({required this.runtimeId, required this.nativeSessionId, required this.title, required this.updatedAt, required this.cwd, required this.worktree, this.branch});

  factory ImportableSession.fromJson(Object? json) {
    final o = JsonObject(json);
    return ImportableSession(
      runtimeId: o.required('runtimeId', asString),
      nativeSessionId: o.required('nativeSessionId', asString),
      title: o.required('title', asString),
      updatedAt: o.required('updatedAt', asInt),
      cwd: o.required('cwd', asString),
      worktree: o.required('worktree', asBool),
      branch: o.optional('branch', asString),
    );
  }

  final String runtimeId;
  final String nativeSessionId;
  final String title;
  final int updatedAt;
  final String cwd;
  final bool worktree;
  final String? branch;

  Map<String, Object?> toJson() => {
    'runtimeId': runtimeId,
    'nativeSessionId': nativeSessionId,
    'title': title,
    'updatedAt': updatedAt,
    'cwd': cwd,
    'worktree': worktree,
    'branch': ?branch,
  };
}

/// 对 Subscribe 的响应始终带 highWater。
final class Subscribed implements CommandResult {
  const Subscribed({this.highWater, this.revision, required this.streamId});

  factory Subscribed.fromJson(Object? json) {
    final o = JsonObject(json, 'Subscribed');
    return Subscribed(
      highWater: o.optional('highWater', asInt),
      revision: o.optional('revision', asInt),
      streamId: o.required('streamId', asString),
    );
  }

  final int? highWater;
  final int? revision;
  final String streamId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Subscribed',
    'highWater': ?highWater,
    'revision': ?revision,
    'streamId': streamId,
  };
}

final class Snapshot implements CommandResult {
  const Snapshot({required this.sessionId, required this.cursor, this.lastTurnEndedSeq, required this.entities, required this.items, this.usage, this.before, this.outsideItems, this.truncatedItems});

  factory Snapshot.fromJson(Object? json) {
    final o = JsonObject(json, 'Snapshot');
    return Snapshot(
      sessionId: o.required('sessionId', asString),
      cursor: o.required('cursor', asInt),
      lastTurnEndedSeq: o.optional('lastTurnEndedSeq', asInt),
      entities: o.required('entities', listOf(Entity.fromJson)),
      items: o.required('items', listOf(SessionItem.fromJson)),
      usage: o.optional('usage', UsageUpdated.fromJson),
      before: o.optional('before', asString),
      outsideItems: o.optional('outsideItems', listOf(SessionItem.fromJson)),
      truncatedItems: o.optional('truncatedItems', listOf(asString)),
    );
  }

  final String sessionId;
  final int cursor;
  /// 会话最近一次 TurnEnded 的序号。
  final int? lastTurnEndedSeq;
  final List<Entity> entities;
  final List<SessionItem> items;
  final UsageUpdated? usage;
  /// 前面还有条目，取更早一页时原样传回。省略表示已到开头。
  final String? before;
  /// 不在 items 这一段里，但未结束或被引用的更早条目。
  final List<SessionItem>? outsideItems;
  /// 因为单帧上限而截短了内容的条目 ID。
  final List<String>? truncatedItems;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Snapshot',
    'sessionId': sessionId,
    'cursor': cursor,
    'lastTurnEndedSeq': ?lastTurnEndedSeq,
    'entities': [for (final e in entities) e.toJson()],
    'items': [for (final e in items) e.toJson()],
    if (usage case final v?) 'usage': v.toJson(),
    'before': ?before,
    if (outsideItems case final v?) 'outsideItems': [for (final e in v) e.toJson()],
    'truncatedItems': ?truncatedItems,
  };
}

sealed class Entity {
  factory Entity.fromJson(Object? json) => switch (tagOf(json)) {
    'Device' => Device.fromJson(json),
    'Project' => Project.fromJson(json),
    'Runtime' => Runtime.fromJson(json),
    'Session' => Session.fromJson(json),
    'Run' => Run.fromJson(json),
    'Turn' => Turn.fromJson(json),
    'Delegation' => Delegation.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get id;
  Map<String, Object?> toJson();
}

final class Run implements Entity {
  const Run({required this.id, required this.sessionId, required this.runtimeId, this.peerId, required this.nativeSessionId, required this.status, this.reason});

  factory Run.fromJson(Object? json) {
    final o = JsonObject(json, 'Run');
    return Run(
      id: o.required('id', asString),
      sessionId: o.required('sessionId', asString),
      runtimeId: o.required('runtimeId', asString),
      peerId: o.optional('peerId', asString),
      nativeSessionId: o.required('nativeSessionId', asString),
      status: o.required('status', ExecutionStatus.fromJson),
      reason: o.optional('reason', asString),
    );
  }

  @override
  final String id;
  final String sessionId;
  final String runtimeId;
  final String? peerId;
  final String nativeSessionId;
  final ExecutionStatus status;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Run',
    'id': id,
    'sessionId': sessionId,
    'runtimeId': runtimeId,
    'peerId': ?peerId,
    'nativeSessionId': nativeSessionId,
    'status': status.value,
    'reason': ?reason,
  };
}

final class Delegation implements CommandResult, Entity {
  const Delegation({this.workspace, this.permissionRequest, required this.id, required this.rootSessionId, required this.parentSessionId, this.childSessionId, required this.depth, this.canDelegate, required this.deviceId, required this.runtimeId, required this.projectId, required this.state, this.permissionMode, required this.revision, this.targetPeerId, this.parentDeviceId, this.rootDeviceId, this.base, this.effectiveAccess, this.cancelPending, this.group, this.partner, this.ungroupedReason});

  factory Delegation.fromJson(Object? json) {
    final o = JsonObject(json, 'Delegation');
    return Delegation(
      workspace: o.optional('workspace', DelegationWorkspace.fromJson),
      permissionRequest: o.optional('permissionRequest', DelegationPermissionRequest.fromJson),
      id: o.required('id', asString),
      rootSessionId: o.required('rootSessionId', asString),
      parentSessionId: o.required('parentSessionId', asString),
      childSessionId: o.optional('childSessionId', asString),
      depth: o.required('depth', asInt),
      canDelegate: o.optional('canDelegate', asBool),
      deviceId: o.required('deviceId', asString),
      runtimeId: o.required('runtimeId', asString),
      projectId: o.required('projectId', asString),
      state: o.required('state', DelegationState.fromJson),
      permissionMode: o.optional('permissionMode', DelegationPermissionMode.fromJson),
      revision: o.required('revision', asInt),
      targetPeerId: o.optional('targetPeerId', asString),
      parentDeviceId: o.optional('parentDeviceId', asString),
      rootDeviceId: o.optional('rootDeviceId', asString),
      base: o.optional('base', DelegationBase.fromJson),
      effectiveAccess: o.optional('effectiveAccess', PeerAccess.fromJson),
      cancelPending: o.optional('cancelPending', asBool),
      group: o.optional('group', Group.fromJson),
      partner: o.optional('partner', PartnerRef.fromJson),
      ungroupedReason: o.optional('ungroupedReason', asString),
    );
  }

  final DelegationWorkspace? workspace;
  final DelegationPermissionRequest? permissionRequest;
  @override
  final String id;
  final String rootSessionId;
  final String parentSessionId;
  final String? childSessionId;
  final int depth;
  final bool? canDelegate;
  final String deviceId;
  final String runtimeId;
  final String projectId;
  final DelegationState state;
  final DelegationPermissionMode? permissionMode;
  final int revision;
  final String? targetPeerId;
  final String? parentDeviceId;
  final String? rootDeviceId;
  final DelegationBase? base;
  final PeerAccess? effectiveAccess;
  final bool? cancelPending;
  final Group? group;
  final PartnerRef? partner;
  /// 指定了分组却没有加入的原因。
  final String? ungroupedReason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Delegation',
    if (workspace case final v?) 'workspace': v.toJson(),
    if (permissionRequest case final v?) 'permissionRequest': v.toJson(),
    'id': id,
    'rootSessionId': rootSessionId,
    'parentSessionId': parentSessionId,
    'childSessionId': ?childSessionId,
    'depth': depth,
    'canDelegate': ?canDelegate,
    'deviceId': deviceId,
    'runtimeId': runtimeId,
    'projectId': projectId,
    'state': state.value,
    if (permissionMode case final v?) 'permissionMode': v.value,
    'revision': revision,
    'targetPeerId': ?targetPeerId,
    'parentDeviceId': ?parentDeviceId,
    'rootDeviceId': ?rootDeviceId,
    if (base case final v?) 'base': v.toJson(),
    if (effectiveAccess case final v?) 'effectiveAccess': v.value,
    'cancelPending': ?cancelPending,
    if (group case final v?) 'group': v.toJson(),
    if (partner case final v?) 'partner': v.toJson(),
    'ungroupedReason': ?ungroupedReason,
  };
}

final class DelegationWorkspace {
  const DelegationWorkspace({required this.path, required this.repositories, required this.notice});

  factory DelegationWorkspace.fromJson(Object? json) {
    final o = JsonObject(json);
    return DelegationWorkspace(
      path: o.required('path', asString),
      repositories: o.required('repositories', listOf(asString)),
      notice: o.required('notice', asString),
    );
  }

  final String path;
  final List<String> repositories;
  final String notice;

  Map<String, Object?> toJson() => {
    'path': path,
    'repositories': repositories,
    'notice': notice,
  };
}

final class DelegationPermissionRequest {
  const DelegationPermissionRequest({required this.harness, required this.parentMode, required this.requestedMode, this.decision});

  factory DelegationPermissionRequest.fromJson(Object? json) {
    final o = JsonObject(json);
    return DelegationPermissionRequest(
      harness: o.required('harness', asString),
      parentMode: o.required('parentMode', DelegationPermissionMode.fromJson),
      requestedMode: o.required('requestedMode', DelegationPermissionMode.fromJson),
      decision: o.optional('decision', DelegationDecision.fromJson),
    );
  }

  final String harness;
  final DelegationPermissionMode parentMode;
  final DelegationPermissionMode requestedMode;
  final DelegationDecision? decision;

  Map<String, Object?> toJson() => {
    'harness': harness,
    'parentMode': parentMode.value,
    'requestedMode': requestedMode.value,
    if (decision case final v?) 'decision': v.value,
  };
}

enum DelegationState {
  queued('queued'),
  accepted('accepted'),
  running('running'),
  awaitingInput('awaiting_input'),
  reported('reported'),
  completed('completed'),
  failed('failed'),
  cancelled('cancelled'),
  unknown('unknown');

  const DelegationState(this.value);
  factory DelegationState.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

sealed class SessionItem {
  factory SessionItem.fromJson(Object? json) => switch (tagOf(json)) {
    'userMessage' => UserMessageItem.fromJson(json),
    'agentMessage' => AgentMessageItem.fromJson(json),
    'reasoning' => ReasoningItem.fromJson(json),
    'plan' => PlanItem.fromJson(json),
    'tool' => ToolItem.fromJson(json),
    'pluginActivity' => PluginActivityItem.fromJson(json),
    'subagent' => SubagentItem.fromJson(json),
    'delegation' => DelegationItem.fromJson(json),
    'handoff' => HandoffItem.fromJson(json),
    'handoffTo' => HandoffToItem.fromJson(json),
    'contextRefresh' => ContextRefreshItem.fromJson(json),
    'topicProposal' => TopicProposalItem.fromJson(json),
    'topicResult' => TopicResultItem.fromJson(json),
    'artifact' => ArtifactItem.fromJson(json),
    'todosCreated' => TodosCreatedItem.fromJson(json),
    'todoCompleted' => TodoCompletedItem.fromJson(json),
    'noteSaved' => NoteSavedItem.fromJson(json),
    'questionBatch' => QuestionBatchItem.fromJson(json),
    'compaction' => CompactionItem.fromJson(json),
    'error' => ErrorItem.fromJson(json),
    'notice' => NoticeItem.fromJson(json),
    'approval' => ApprovalItem.fromJson(json),
    'question' => QuestionItem.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get id;
  String? get turnId;
  String? get parentItemId;
  int? get startedAt;
  int? get endedAt;
  Map<String, Object?> toJson();
}

final class UserMessageItem implements SessionItem {
  const UserMessageItem({this.origin, this.references, this.remoteReferences, this.resourceReferences, this.partners, this.replyFrom, required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, this.attachments, this.answersTo, required this.text});

  factory UserMessageItem.fromJson(Object? json) {
    final o = JsonObject(json, 'userMessage');
    return UserMessageItem(
      origin: o.optional('origin', UserMessageItemOrigin.fromJson),
      references: o.optional('references', listOf(asString)),
      remoteReferences: o.optional('remoteReferences', listOf(RemoteSessionReferencesItem.fromJson)),
      resourceReferences: o.optional('resourceReferences', listOf(ResourceReference.fromJson)),
      partners: o.optional('partners', listOf(PartnerRef.fromJson)),
      replyFrom: o.optional('replyFrom', asString),
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      attachments: o.optional('attachments', listOf(Attachment.fromJson)),
      answersTo: o.optional('answersTo', AnswersTo.fromJson),
      text: o.required('text', asString),
    );
  }

  /// 插入本轮的非用户消息。整轮由插件唤醒时仍用 Turn.origin。
  final UserMessageItemOrigin? origin;
  final List<String>? references;
  final List<RemoteSessionReferencesItem>? remoteReferences;
  final List<ResourceReference>? resourceReferences;
  final List<PartnerRef>? partners;
  final String? replyFrom;
  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final List<Attachment>? attachments;
  final AnswersTo? answersTo;
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'userMessage',
    if (origin case final v?) 'origin': v.toJson(),
    'references': ?references,
    if (remoteReferences case final v?) 'remoteReferences': [for (final e in v) e.toJson()],
    if (resourceReferences case final v?) 'resourceReferences': [for (final e in v) e.toJson()],
    if (partners case final v?) 'partners': [for (final e in v) e.toJson()],
    'replyFrom': ?replyFrom,
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    if (attachments case final v?) 'attachments': [for (final e in v) e.toJson()],
    if (answersTo case final v?) 'answersTo': v.toJson(),
    'text': text,
  };
}

/// 插入本轮的非用户消息。整轮由插件唤醒时仍用 Turn.origin。
final class UserMessageItemOrigin {
  const UserMessageItemOrigin({required this.kind, this.pluginId, this.delegationId, this.sessionId, this.remote});

  factory UserMessageItemOrigin.fromJson(Object? json) {
    final o = JsonObject(json);
    return UserMessageItemOrigin(
      kind: o.required('kind', UserMessageItemOriginKind.fromJson),
      pluginId: o.optional('pluginId', asString),
      delegationId: o.optional('delegationId', asString),
      sessionId: o.optional('sessionId', asString),
      remote: o.optional('remote', asBool),
    );
  }

  final UserMessageItemOriginKind kind;
  final String? pluginId;
  final String? delegationId;
  final String? sessionId;
  final bool? remote;

  Map<String, Object?> toJson() => {
    'kind': kind.value,
    'pluginId': ?pluginId,
    'delegationId': ?delegationId,
    'sessionId': ?sessionId,
    'remote': ?remote,
  };
}

enum UserMessageItemOriginKind {
  plugin('plugin'),
  delegation('delegation'),
  session('session');

  const UserMessageItemOriginKind(this.value);
  factory UserMessageItemOriginKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class Attachment {
  const Attachment({required this.id, required this.name, required this.mimeType, required this.size});

  factory Attachment.fromJson(Object? json) {
    final o = JsonObject(json);
    return Attachment(
      id: o.required('id', asString),
      name: o.required('name', asString),
      mimeType: o.required('mimeType', asString),
      size: o.required('size', asInt),
    );
  }

  final String id;
  final String name;
  final String mimeType;
  final int size;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'mimeType': mimeType,
    'size': size,
  };
}

/// 这条消息带着一张提问卡的回答。条目的 text 是 daemon 拼成的问答和用户另写的话。
final class AnswersTo {
  const AnswersTo({required this.itemId, this.text});

  factory AnswersTo.fromJson(Object? json) {
    final o = JsonObject(json);
    return AnswersTo(
      itemId: o.required('itemId', asString),
      text: o.optional('text', asString),
    );
  }

  /// questionBatch 条目的 ID。
  final String itemId;
  /// 用户另写的话。省略表示只提交了回答。
  final String? text;

  Map<String, Object?> toJson() => {
    'itemId': itemId,
    'text': ?text,
  };
}

final class AgentMessageItem implements SessionItem, RemoteItem {
  const AgentMessageItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.text});

  factory AgentMessageItem.fromJson(Object? json) {
    final o = JsonObject(json, 'agentMessage');
    return AgentMessageItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      text: o.required('text', asString),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'agentMessage',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'text': text,
  };
}

enum ItemStatus {
  pending('pending'),
  running('running'),
  completed('completed'),
  failed('failed'),
  cancelled('cancelled');

  const ItemStatus(this.value);
  factory ItemStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ReasoningItem implements SessionItem, RemoteItem {
  const ReasoningItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.text});

  factory ReasoningItem.fromJson(Object? json) {
    final o = JsonObject(json, 'reasoning');
    return ReasoningItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      text: o.required('text', asString),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'reasoning',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'text': text,
  };
}

final class PlanItem implements SessionItem, RemoteItem {
  const PlanItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, this.text, required this.steps});

  factory PlanItem.fromJson(Object? json) {
    final o = JsonObject(json, 'plan');
    return PlanItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      text: o.optional('text', asString),
      steps: o.required('steps', listOf(PlanStep.fromJson)),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final String? text;
  final List<PlanStep> steps;

  @override
  Map<String, Object?> toJson() => {
    'type': 'plan',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'text': ?text,
    'steps': [for (final e in steps) e.toJson()],
  };
}

final class PlanStep {
  const PlanStep({required this.text, required this.status});

  factory PlanStep.fromJson(Object? json) {
    final o = JsonObject(json);
    return PlanStep(
      text: o.required('text', asString),
      status: o.required('status', ItemStatus.fromJson),
    );
  }

  final String text;
  final ItemStatus status;

  Map<String, Object?> toJson() => {
    'text': text,
    'status': status.value,
  };
}

final class ToolItem implements SessionItem, RemoteItem {
  const ToolItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.kind, required this.title, required this.rawInput, required this.locations, this.imageVersion, required this.content, this.command, this.cwd, this.output, this.outputTruncated, this.exitCode});

  factory ToolItem.fromJson(Object? json) {
    final o = JsonObject(json, 'tool');
    return ToolItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      kind: o.required('kind', ToolKind.fromJson),
      title: o.required('title', asString),
      rawInput: o.required('rawInput', asJson),
      locations: o.required('locations', listOf(ToolLocation.fromJson)),
      imageVersion: o.optional('imageVersion', asString),
      content: o.required('content', listOf(ToolContent.fromJson)),
      command: o.optional('command', asString),
      cwd: o.optional('cwd', asString),
      output: o.optional('output', asString),
      outputTruncated: o.optional('outputTruncated', asBool),
      exitCode: o.optional('exitCode', asInt),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final ToolKind kind;
  final String title;
  final Object? rawInput;
  final List<ToolLocation> locations;
  /// 原生工具成功读图时记录的文件版本，仅用来防止误读替换后的文件。
  final String? imageVersion;
  final List<ToolContent> content;
  final String? command;
  final String? cwd;
  final String? output;
  final bool? outputTruncated;
  final int? exitCode;

  @override
  Map<String, Object?> toJson() => {
    'type': 'tool',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'kind': kind.value,
    'title': title,
    'rawInput': rawInput,
    'locations': [for (final e in locations) e.toJson()],
    'imageVersion': ?imageVersion,
    'content': [for (final e in content) e.toJson()],
    'command': ?command,
    'cwd': ?cwd,
    'output': ?output,
    'outputTruncated': ?outputTruncated,
    'exitCode': ?exitCode,
  };
}

enum ToolKind {
  read('read'),
  edit('edit'),
  delete('delete'),
  move('move'),
  search('search'),
  execute('execute'),
  think('think'),
  fetch('fetch'),
  switchMode('switch_mode'),
  other('other');

  const ToolKind(this.value);
  factory ToolKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ToolLocation {
  const ToolLocation({required this.path, this.line});

  factory ToolLocation.fromJson(Object? json) {
    final o = JsonObject(json);
    return ToolLocation(
      path: o.required('path', asString),
      line: o.optional('line', asInt),
    );
  }

  final String path;
  final int? line;

  Map<String, Object?> toJson() => {
    'path': path,
    'line': ?line,
  };
}

sealed class ToolContent {
  factory ToolContent.fromJson(Object? json) => switch (tagOf(json)) {
    'markdown' => MarkdownContent.fromJson(json),
    'diff' => DiffContent.fromJson(json),
    'ref' => RefContent.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class MarkdownContent implements ToolContent {
  const MarkdownContent({required this.text});

  factory MarkdownContent.fromJson(Object? json) {
    final o = JsonObject(json, 'markdown');
    return MarkdownContent(
      text: o.required('text', asString),
    );
  }

  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'markdown',
    'text': text,
  };
}

final class DiffContent implements ToolContent {
  const DiffContent({required this.path, this.oldText, this.newText, required this.hunks, required this.additions, required this.deletions, required this.truncated});

  factory DiffContent.fromJson(Object? json) {
    final o = JsonObject(json, 'diff');
    return DiffContent(
      path: o.required('path', asString),
      oldText: o.optional('oldText', asString),
      newText: o.optional('newText', asString),
      hunks: o.required('hunks', listOf(DiffHunk.fromJson)),
      additions: o.required('additions', asInt),
      deletions: o.required('deletions', asInt),
      truncated: o.required('truncated', asBool),
    );
  }

  final String path;
  final String? oldText;
  final String? newText;
  final List<DiffHunk> hunks;
  final int additions;
  final int deletions;
  final bool truncated;

  @override
  Map<String, Object?> toJson() => {
    'type': 'diff',
    'path': path,
    'oldText': ?oldText,
    'newText': ?newText,
    'hunks': [for (final e in hunks) e.toJson()],
    'additions': additions,
    'deletions': deletions,
    'truncated': truncated,
  };
}

final class DiffHunk {
  const DiffHunk({required this.oldStart, required this.newStart, required this.oldText, required this.newText});

  factory DiffHunk.fromJson(Object? json) {
    final o = JsonObject(json);
    return DiffHunk(
      oldStart: o.required('oldStart', asInt),
      newStart: o.required('newStart', asInt),
      oldText: o.required('oldText', asString),
      newText: o.required('newText', asString),
    );
  }

  final int oldStart;
  final int newStart;
  final String oldText;
  final String newText;

  Map<String, Object?> toJson() => {
    'oldStart': oldStart,
    'newStart': newStart,
    'oldText': oldText,
    'newText': newText,
  };
}

final class RefContent implements ToolContent {
  const RefContent({required this.uri, required this.mimeType, required this.title});

  factory RefContent.fromJson(Object? json) {
    final o = JsonObject(json, 'ref');
    return RefContent(
      uri: o.required('uri', asString),
      mimeType: o.required('mimeType', asString),
      title: o.required('title', asString),
    );
  }

  final String uri;
  final String mimeType;
  final String title;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ref',
    'uri': uri,
    'mimeType': mimeType,
    'title': title,
  };
}

final class PluginActivityItem implements SessionItem {
  const PluginActivityItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.pluginId, required this.phase, required this.status, this.message});

  factory PluginActivityItem.fromJson(Object? json) {
    final o = JsonObject(json, 'pluginActivity');
    return PluginActivityItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      pluginId: o.required('pluginId', asString),
      phase: o.required('phase', PluginActivityItemPhase.fromJson),
      status: o.required('status', PluginActivityItemStatus.fromJson),
      message: o.optional('message', asString),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String pluginId;
  final PluginActivityItemPhase phase;
  final PluginActivityItemStatus status;
  final String? message;

  @override
  Map<String, Object?> toJson() => {
    'type': 'pluginActivity',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'pluginId': pluginId,
    'phase': phase.value,
    'status': status.value,
    'message': ?message,
  };
}

enum PluginActivityItemPhase {
  turnStarting('turnStarting'),
  turnEnding('turnEnding');

  const PluginActivityItemPhase(this.value);
  factory PluginActivityItemPhase.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum PluginActivityItemStatus {
  running('running'),
  completed('completed'),
  failed('failed'),
  cancelled('cancelled');

  const PluginActivityItemStatus(this.value);
  factory PluginActivityItemStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class SubagentItem implements SessionItem {
  const SubagentItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.childSessionId, this.taskPending, this.agentName, this.toolCount, this.durationMs, required this.task, this.reason, this.result});

  factory SubagentItem.fromJson(Object? json) {
    final o = JsonObject(json, 'subagent');
    return SubagentItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      childSessionId: o.required('childSessionId', asString),
      taskPending: o.optional('taskPending', asBool),
      agentName: o.optional('agentName', asString),
      toolCount: o.optional('toolCount', asInt),
      durationMs: o.optional('durationMs', asInt),
      task: o.required('task', asString),
      reason: o.optional('reason', asString),
      result: o.optional('result', asString),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final String childSessionId;
  /// 正在等待原生任务原文，task 暂为兼容旧端的提示。
  final bool? taskPending;
  /// 原生子 Agent 的名称。
  final String? agentName;
  /// 此子会话的工具调用次数，不含下级。
  final int? toolCount;
  /// 原生 Agent 报告的实际用时。
  final int? durationMs;
  final String task;
  final String? reason;
  final String? result;

  @override
  Map<String, Object?> toJson() => {
    'type': 'subagent',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'childSessionId': childSessionId,
    'taskPending': ?taskPending,
    'agentName': ?agentName,
    'toolCount': ?toolCount,
    'durationMs': ?durationMs,
    'task': task,
    'reason': ?reason,
    'result': ?result,
  };
}

final class DelegationItem implements SessionItem {
  const DelegationItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.delegation, this.takenOverBy, required this.task, required this.notification, this.receipt, this.pending, this.reason});

  factory DelegationItem.fromJson(Object? json) {
    final o = JsonObject(json, 'delegation');
    return DelegationItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      delegation: o.required('delegation', Delegation.fromJson),
      takenOverBy: o.optional('takenOverBy', asString),
      task: o.required('task', asString),
      notification: o.required('notification', DelegationNotification.fromJson),
      receipt: o.optional('receipt', DelegationReceipt.fromJson),
      pending: o.optional('pending', listOf(AttentionRef.fromJson)),
      reason: o.optional('reason', asString),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final Delegation delegation;
  final String? takenOverBy;
  final String task;
  final DelegationNotification notification;
  final DelegationReceipt? receipt;
  final List<AttentionRef>? pending;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'delegation',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'delegation': delegation.toJson(),
    'takenOverBy': ?takenOverBy,
    'task': task,
    'notification': notification.value,
    if (receipt case final v?) 'receipt': v.toJson(),
    if (pending case final v?) 'pending': [for (final e in v) e.toJson()],
    'reason': ?reason,
  };
}

final class DelegationReceipt {
  const DelegationReceipt({required this.turnId, required this.revision, required this.status, required this.text, this.partial, this.summary, this.permissionMode, this.deliveredToTurnId, this.reason});

  factory DelegationReceipt.fromJson(Object? json) {
    final o = JsonObject(json);
    return DelegationReceipt(
      turnId: o.required('turnId', asString),
      revision: o.required('revision', asInt),
      status: o.required('status', EndStatus.fromJson),
      text: o.required('text', asString),
      partial: o.optional('partial', asBool),
      summary: o.optional('summary', ResultSummary.fromJson),
      permissionMode: o.optional('permissionMode', DelegationPermissionMode.fromJson),
      deliveredToTurnId: o.optional('deliveredToTurnId', asString),
      reason: o.optional('reason', asString),
    );
  }

  final String turnId;
  final int revision;
  final EndStatus status;
  final String text;
  final bool? partial;
  final ResultSummary? summary;
  final DelegationPermissionMode? permissionMode;
  final String? deliveredToTurnId;
  final String? reason;

  Map<String, Object?> toJson() => {
    'turnId': turnId,
    'revision': revision,
    'status': status.value,
    'text': text,
    'partial': ?partial,
    if (summary case final v?) 'summary': v.toJson(),
    if (permissionMode case final v?) 'permissionMode': v.value,
    'deliveredToTurnId': ?deliveredToTurnId,
    'reason': ?reason,
  };
}

enum EndStatus {
  completed('completed'),
  cancelled('cancelled'),
  failed('failed');

  const EndStatus(this.value);
  factory EndStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// submitted 为 false 时 text 截自最后回复，其余字段省略。
final class ResultSummary {
  const ResultSummary({required this.submitted, this.outcome, required this.text, this.openIssues, this.decision});

  factory ResultSummary.fromJson(Object? json) {
    final o = JsonObject(json);
    return ResultSummary(
      submitted: o.required('submitted', asBool),
      outcome: o.optional('outcome', ResultOutcome.fromJson),
      text: o.required('text', asString),
      openIssues: o.optional('openIssues', listOf(asString)),
      decision: o.optional('decision', asString),
    );
  }

  final bool submitted;
  final ResultOutcome? outcome;
  final String text;
  final List<String>? openIssues;
  final String? decision;

  Map<String, Object?> toJson() => {
    'submitted': submitted,
    if (outcome case final v?) 'outcome': v.value,
    'text': text,
    'openIssues': ?openIssues,
    'decision': ?decision,
  };
}

final class AttentionRef {
  const AttentionRef({required this.deviceId, required this.sessionId, required this.itemId, required this.turnId, required this.kind, required this.status, this.secret, this.agentReviewable, this.approval, this.delegationId, this.rootSessionId});

  factory AttentionRef.fromJson(Object? json) {
    final o = JsonObject(json);
    return AttentionRef(
      deviceId: o.required('deviceId', asString),
      sessionId: o.required('sessionId', asString),
      itemId: o.required('itemId', asString),
      turnId: o.required('turnId', asString),
      kind: o.required('kind', asString),
      status: o.required('status', asString),
      secret: o.optional('secret', asBool),
      agentReviewable: o.optional('agentReviewable', asBool),
      approval: o.optional('approval', RemoteApprovalPreview.fromJson),
      delegationId: o.optional('delegationId', asString),
      rootSessionId: o.optional('rootSessionId', asString),
    );
  }

  final String deviceId;
  final String sessionId;
  final String itemId;
  final String turnId;
  final String kind;
  final String status;
  final bool? secret;
  final bool? agentReviewable;
  final RemoteApprovalPreview? approval;
  final String? delegationId;
  final String? rootSessionId;

  Map<String, Object?> toJson() => {
    'deviceId': deviceId,
    'sessionId': sessionId,
    'itemId': itemId,
    'turnId': turnId,
    'kind': kind,
    'status': status,
    'secret': ?secret,
    'agentReviewable': ?agentReviewable,
    if (approval case final v?) 'approval': v.toJson(),
    'delegationId': ?delegationId,
    'rootSessionId': ?rootSessionId,
  };
}

final class RemoteApprovalPreview {
  const RemoteApprovalPreview({required this.prompt, required this.options, required this.tool});

  factory RemoteApprovalPreview.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteApprovalPreview(
      prompt: o.required('prompt', asString),
      options: o.required('options', listOf(ApprovalDecision.fromJson)),
      tool: o.required('tool', RemoteApprovalPreviewTool.fromJson),
    );
  }

  final String prompt;
  final List<ApprovalDecision> options;
  final RemoteApprovalPreviewTool tool;

  Map<String, Object?> toJson() => {
    'prompt': prompt,
    'options': [for (final e in options) e.value],
    'tool': tool.toJson(),
  };
}

final class RemoteApprovalPreviewTool {
  const RemoteApprovalPreviewTool({required this.title, required this.kind, required this.inputSummary});

  factory RemoteApprovalPreviewTool.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteApprovalPreviewTool(
      title: o.required('title', asString),
      kind: o.required('kind', ToolKind.fromJson),
      inputSummary: o.required('inputSummary', asString),
    );
  }

  final String title;
  final ToolKind kind;
  final String inputSummary;

  Map<String, Object?> toJson() => {
    'title': title,
    'kind': kind.value,
    'inputSummary': inputSummary,
  };
}

final class HandoffItem implements SessionItem {
  const HandoffItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.fromSessionId, required this.sections, required this.estimatedTokens});

  factory HandoffItem.fromJson(Object? json) {
    final o = JsonObject(json, 'handoff');
    return HandoffItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      fromSessionId: o.required('fromSessionId', asString),
      sections: o.required('sections', listOf(ContextSection.fromJson)),
      estimatedTokens: o.required('estimatedTokens', asInt),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String fromSessionId;
  final List<ContextSection> sections;
  final int estimatedTokens;

  @override
  Map<String, Object?> toJson() => {
    'type': 'handoff',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'fromSessionId': fromSessionId,
    'sections': [for (final e in sections) e.toJson()],
    'estimatedTokens': estimatedTokens,
  };
}

/// 带进新上下文的一部分。omitted 是没有带上的条数，error 表示插件未能提供内容。
final class ContextSection {
  const ContextSection({required this.kind, this.pluginId, required this.count, required this.omitted, required this.estimatedTokens, required this.text, this.error});

  factory ContextSection.fromJson(Object? json) {
    final o = JsonObject(json);
    return ContextSection(
      kind: o.required('kind', ContextSectionKind.fromJson),
      pluginId: o.optional('pluginId', asString),
      count: o.required('count', asInt),
      omitted: o.required('omitted', asInt),
      estimatedTokens: o.required('estimatedTokens', asInt),
      text: o.required('text', asString),
      error: o.optional('error', asString),
    );
  }

  final ContextSectionKind kind;
  final String? pluginId;
  final int count;
  final int omitted;
  final int estimatedTokens;
  final String text;
  final String? error;

  Map<String, Object?> toJson() => {
    'kind': kind.value,
    'pluginId': ?pluginId,
    'count': count,
    'omitted': omitted,
    'estimatedTokens': estimatedTokens,
    'text': text,
    'error': ?error,
  };
}

enum ContextSectionKind {
  plugin('plugin'),
  userMessages('userMessages'),
  recentMessages('recentMessages'),
  compaction('compaction'),
  tools('tools');

  const ContextSectionKind(this.value);
  factory ContextSectionKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class HandoffToItem implements SessionItem {
  const HandoffToItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.toSessionId});

  factory HandoffToItem.fromJson(Object? json) {
    final o = JsonObject(json, 'handoffTo');
    return HandoffToItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      toSessionId: o.required('toSessionId', asString),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String toSessionId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'handoffTo',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'toSessionId': toSessionId,
  };
}

final class ContextRefreshItem implements SessionItem {
  const ContextRefreshItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.trigger, required this.sections, required this.estimatedTokens, this.reason});

  factory ContextRefreshItem.fromJson(Object? json) {
    final o = JsonObject(json, 'contextRefresh');
    return ContextRefreshItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ContextRefreshItemStatus.fromJson),
      trigger: o.required('trigger', ContextRefreshItemTrigger.fromJson),
      sections: o.required('sections', listOf(ContextSection.fromJson)),
      estimatedTokens: o.required('estimatedTokens', asInt),
      reason: o.optional('reason', asString),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ContextRefreshItemStatus status;
  final ContextRefreshItemTrigger trigger;
  final List<ContextSection> sections;
  final int estimatedTokens;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'contextRefresh',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'trigger': trigger.value,
    'sections': [for (final e in sections) e.toJson()],
    'estimatedTokens': estimatedTokens,
    'reason': ?reason,
  };
}

enum ContextRefreshItemStatus {
  completed('completed'),
  failed('failed');

  const ContextRefreshItemStatus(this.value);
  factory ContextRefreshItemStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum ContextRefreshItemTrigger {
  manual('manual'),
  auto('auto');

  const ContextRefreshItemTrigger(this.value);
  factory ContextRefreshItemTrigger.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// Super Agent 提议的话题，写在主对话里。不等待用户，不算待处理事项。
final class TopicProposalItem implements SessionItem {
  const TopicProposalItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.topics});

  factory TopicProposalItem.fromJson(Object? json) {
    final o = JsonObject(json, 'topicProposal');
    return TopicProposalItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      topics: o.required('topics', listOf(ProposedTopic.fromJson)),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final List<ProposedTopic> topics;

  @override
  Map<String, Object?> toJson() => {
    'type': 'topicProposal',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'topics': [for (final e in topics) e.toJson()],
  };
}

final class ProposedTopic {
  const ProposedTopic({required this.id, required this.title, required this.message, required this.toDecide, this.topicSessionId, this.firstMessageStatus});

  factory ProposedTopic.fromJson(Object? json) {
    final o = JsonObject(json);
    return ProposedTopic(
      id: o.required('id', asString),
      title: o.required('title', asString),
      message: o.required('message', asString),
      toDecide: o.required('toDecide', asString),
      topicSessionId: o.optional('topicSessionId', asString),
      firstMessageStatus: o.optional('firstMessageStatus', ProposedTopicFirstMessageStatus.fromJson),
    );
  }

  /// 由 daemon 分配，在条目内唯一。
  final String id;
  final String title;
  final String message;
  final String toDecide;
  /// 开始后的话题会话。省略表示未开始。
  final String? topicSessionId;
  /// 首句明确未发出时可重发，尚未确认送达时不可重发。确认后省略。
  final ProposedTopicFirstMessageStatus? firstMessageStatus;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'message': message,
    'toDecide': toDecide,
    'topicSessionId': ?topicSessionId,
    if (firstMessageStatus case final v?) 'firstMessageStatus': v.value,
  };
}

/// 首句明确未发出时可重发，尚未确认送达时不可重发。确认后省略。
enum ProposedTopicFirstMessageStatus {
  failed('failed'),
  unconfirmed('unconfirmed');

  const ProposedTopicFirstMessageStatus(this.value);
  factory ProposedTopicFirstMessageStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 话题的一次交回，在话题和主对话里各写一条。
final class TopicResultItem implements SessionItem {
  const TopicResultItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.topicSessionId, required this.mainSessionId, required this.revision, required this.conclusion, this.evidence, this.noEvidenceReason, this.openIssues, this.tasks, this.files, required this.recordPath, this.deliveredToTurnId});

  factory TopicResultItem.fromJson(Object? json) {
    final o = JsonObject(json, 'topicResult');
    return TopicResultItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      topicSessionId: o.required('topicSessionId', asString),
      mainSessionId: o.required('mainSessionId', asString),
      revision: o.required('revision', asInt),
      conclusion: o.required('conclusion', asString),
      evidence: o.optional('evidence', listOf(asString)),
      noEvidenceReason: o.optional('noEvidenceReason', asString),
      openIssues: o.optional('openIssues', listOf(asString)),
      tasks: o.optional('tasks', listOf(TopicTask.fromJson)),
      files: o.optional('files', listOf(asString)),
      recordPath: o.required('recordPath', asString),
      deliveredToTurnId: o.optional('deliveredToTurnId', asString),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String topicSessionId;
  final String mainSessionId;
  /// 这个话题第几次交回。
  final int revision;
  final String conclusion;
  final List<String>? evidence;
  final String? noEvidenceReason;
  /// 旧版本交回的遗留问题，新的交回改用 tasks。
  final List<String>? openIssues;
  final List<TopicTask>? tasks;
  final List<String>? files;
  /// 话题记录目录的绝对路径。
  final String recordPath;
  /// 只用于主对话的条目，收到这次交回的主对话轮次。
  final String? deliveredToTurnId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'topicResult',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'topicSessionId': topicSessionId,
    'mainSessionId': mainSessionId,
    'revision': revision,
    'conclusion': conclusion,
    'evidence': ?evidence,
    'noEvidenceReason': ?noEvidenceReason,
    'openIssues': ?openIssues,
    if (tasks case final v?) 'tasks': [for (final e in v) e.toJson()],
    'files': ?files,
    'recordPath': recordPath,
    'deliveredToTurnId': ?deliveredToTurnId,
  };
}

final class ArtifactItem implements SessionItem {
  const ArtifactItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, this.deviceId, required this.artifactId, required this.version, required this.action, required this.title, required this.kind, required this.entry, required this.fileCount, required this.totalBytes});

  factory ArtifactItem.fromJson(Object? json) {
    final o = JsonObject(json, 'artifact');
    return ArtifactItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      deviceId: o.optional('deviceId', asString),
      artifactId: o.required('artifactId', asString),
      version: o.required('version', asInt),
      action: o.required('action', ArtifactItemAction.fromJson),
      title: o.required('title', asString),
      kind: o.required('kind', ArtifactKind.fromJson),
      entry: o.required('entry', asString),
      fileCount: o.required('fileCount', asInt),
      totalBytes: o.required('totalBytes', asInt),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String? deviceId;
  final String artifactId;
  final int version;
  final ArtifactItemAction action;
  final String title;
  final ArtifactKind kind;
  final String entry;
  final int fileCount;
  final int totalBytes;

  @override
  Map<String, Object?> toJson() => {
    'type': 'artifact',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'deviceId': ?deviceId,
    'artifactId': artifactId,
    'version': version,
    'action': action.value,
    'title': title,
    'kind': kind.value,
    'entry': entry,
    'fileCount': fileCount,
    'totalBytes': totalBytes,
  };
}

enum ArtifactItemAction {
  created('created'),
  updated('updated');

  const ArtifactItemAction(this.value);
  factory ArtifactItemAction.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class TodosCreatedItem implements SessionItem {
  const TodosCreatedItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.todos});

  factory TodosCreatedItem.fromJson(Object? json) {
    final o = JsonObject(json, 'todosCreated');
    return TodosCreatedItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      todos: o.required('todos', listOf(TodoCard.fromJson)),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final List<TodoCard> todos;

  @override
  Map<String, Object?> toJson() => {
    'type': 'todosCreated',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'todos': [for (final e in todos) e.toJson()],
  };
}

final class TodoCard {
  const TodoCard({this.deviceId, required this.todoId, required this.title, this.project, this.quadrant});

  factory TodoCard.fromJson(Object? json) {
    final o = JsonObject(json);
    return TodoCard(
      deviceId: o.optional('deviceId', asString),
      todoId: o.required('todoId', asString),
      title: o.required('title', asString),
      project: o.optional('project', WorkbenchProject.fromJson),
      quadrant: o.optional('quadrant', TodoQuadrant.fromJson),
    );
  }

  final String? deviceId;
  final String todoId;
  final String title;
  final WorkbenchProject? project;
  final TodoQuadrant? quadrant;

  Map<String, Object?> toJson() => {
    'deviceId': ?deviceId,
    'todoId': todoId,
    'title': title,
    if (project case final v?) 'project': v.toJson(),
    if (quadrant case final v?) 'quadrant': v.value,
  };
}

final class TodoCompletedItem implements SessionItem {
  const TodoCompletedItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.todo, required this.previousStatus});

  factory TodoCompletedItem.fromJson(Object? json) {
    final o = JsonObject(json, 'todoCompleted');
    return TodoCompletedItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      todo: o.required('todo', TodoCard.fromJson),
      previousStatus: o.required('previousStatus', TodoStatus.fromJson),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final TodoCard todo;
  final TodoStatus previousStatus;

  @override
  Map<String, Object?> toJson() => {
    'type': 'todoCompleted',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'todo': todo.toJson(),
    'previousStatus': previousStatus.value,
  };
}

final class NoteSavedItem implements SessionItem {
  const NoteSavedItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.noteId, required this.title, required this.projects});

  factory NoteSavedItem.fromJson(Object? json) {
    final o = JsonObject(json, 'noteSaved');
    return NoteSavedItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      noteId: o.required('noteId', asString),
      title: o.required('title', asString),
      projects: o.required('projects', listOf(WorkbenchProject.fromJson)),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String noteId;
  final String title;
  final List<WorkbenchProject> projects;

  @override
  Map<String, Object?> toJson() => {
    'type': 'noteSaved',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'noteId': noteId,
    'title': title,
    'projects': [for (final e in projects) e.toJson()],
  };
}

/// 一批互不依赖的决策问题。不阻塞轮次，由用户的下一条消息回答或跳过。
final class QuestionBatchItem implements SessionItem {
  const QuestionBatchItem({required this.id, required this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.questions, this.results});

  factory QuestionBatchItem.fromJson(Object? json) {
    final o = JsonObject(json, 'questionBatch');
    return QuestionBatchItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', QuestionBatchItemStatus.fromJson),
      questions: o.required('questions', listOf(BatchQuestion.fromJson)),
      results: o.optional('results', listOf(BatchResult.fromJson)),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final QuestionBatchItemStatus status;
  final List<BatchQuestion> questions;
  final List<BatchResult>? results;

  @override
  Map<String, Object?> toJson() => {
    'type': 'questionBatch',
    'id': id,
    'turnId': turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'questions': [for (final e in questions) e.toJson()],
    if (results case final v?) 'results': [for (final e in v) e.toJson()],
  };
}

enum QuestionBatchItemStatus {
  pending('pending'),
  answered('answered'),
  skipped('skipped');

  const QuestionBatchItemStatus(this.value);
  factory QuestionBatchItemStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class CompactionItem implements SessionItem, RemoteItem {
  const CompactionItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, this.summary, this.beforeTokens, this.afterTokens});

  factory CompactionItem.fromJson(Object? json) {
    final o = JsonObject(json, 'compaction');
    return CompactionItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', ItemStatus.fromJson),
      summary: o.optional('summary', asString),
      beforeTokens: o.optional('beforeTokens', asInt),
      afterTokens: o.optional('afterTokens', asInt),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final ItemStatus status;
  final String? summary;
  final int? beforeTokens;
  final int? afterTokens;

  @override
  Map<String, Object?> toJson() => {
    'type': 'compaction',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'summary': ?summary,
    'beforeTokens': ?beforeTokens,
    'afterTokens': ?afterTokens,
  };
}

final class ErrorItem implements SessionItem, RemoteItem {
  const ErrorItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.message, required this.retryable});

  factory ErrorItem.fromJson(Object? json) {
    final o = JsonObject(json, 'error');
    return ErrorItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      message: o.required('message', asString),
      retryable: o.required('retryable', asBool),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String message;
  final bool retryable;

  @override
  Map<String, Object?> toJson() => {
    'type': 'error',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'message': message,
    'retryable': retryable,
  };
}

final class NoticeItem implements SessionItem, RemoteItem {
  const NoticeItem({required this.id, this.turnId, this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.text});

  factory NoticeItem.fromJson(Object? json) {
    final o = JsonObject(json, 'notice');
    return NoticeItem(
      id: o.required('id', asString),
      turnId: o.optional('turnId', asString),
      parentItemId: o.optional('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', asString),
      text: o.required('text', asString),
    );
  }

  @override
  final String id;
  @override
  final String? turnId;
  @override
  final String? parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final String status;
  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'notice',
    'id': id,
    'turnId': ?turnId,
    'parentItemId': ?parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status,
    'text': text,
  };
}

final class ApprovalItem implements SessionItem, RemoteCallbackRequest {
  const ApprovalItem({this.detailsOmitted, required this.id, required this.turnId, required this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.prompt, required this.options, this.decision, this.decidedBy, this.decidedByAgent, this.reviewingSession, this.mcpServerName, this.diffs, this.grant, this.answeredOn});

  factory ApprovalItem.fromJson(Object? json) {
    final o = JsonObject(json, 'approval');
    return ApprovalItem(
      detailsOmitted: o.optional('detailsOmitted', asBool),
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.required('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', RequestStatus.fromJson),
      prompt: o.required('prompt', asString),
      options: o.required('options', listOf(ApprovalDecision.fromJson)),
      decision: o.optional('decision', ApprovalDecision.fromJson),
      decidedBy: o.optional('decidedBy', ApprovalItemDecidedBy.fromJson),
      decidedByAgent: o.optional('decidedByAgent', ApprovalItemDecidedByAgent.fromJson),
      reviewingSession: o.optional('reviewingSession', asString),
      mcpServerName: o.optional('mcpServerName', asString),
      diffs: o.optional('diffs', listOf(DiffContent.fromJson)),
      grant: o.optional('grant', ApprovalGrant.fromJson),
      answeredOn: o.optional('answeredOn', AnswerDevice.fromJson),
    );
  }

  final bool? detailsOmitted;
  @override
  final String id;
  @override
  final String turnId;
  @override
  final String parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final RequestStatus status;
  final String prompt;
  final List<ApprovalDecision> options;
  final ApprovalDecision? decision;
  final ApprovalItemDecidedBy? decidedBy;
  final ApprovalItemDecidedByAgent? decidedByAgent;
  final String? reviewingSession;
  final String? mcpServerName;
  final List<DiffContent>? diffs;
  final ApprovalGrant? grant;
  final AnswerDevice? answeredOn;

  @override
  Map<String, Object?> toJson() => {
    'type': 'approval',
    'detailsOmitted': ?detailsOmitted,
    'id': id,
    'turnId': turnId,
    'parentItemId': parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'prompt': prompt,
    'options': [for (final e in options) e.value],
    if (decision case final v?) 'decision': v.value,
    if (decidedBy case final v?) 'decidedBy': v.value,
    if (decidedByAgent case final v?) 'decidedByAgent': v.toJson(),
    'reviewingSession': ?reviewingSession,
    'mcpServerName': ?mcpServerName,
    if (diffs case final v?) 'diffs': [for (final e in v) e.toJson()],
    if (grant case final v?) 'grant': v.toJson(),
    if (answeredOn case final v?) 'answeredOn': v.toJson(),
  };
}

enum RequestStatus {
  pending('pending'),
  answered('answered'),
  expired('expired');

  const RequestStatus(this.value);
  factory RequestStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum ApprovalItemDecidedBy {
  user('user'),
  unattended('unattended'),
  agent('agent');

  const ApprovalItemDecidedBy(this.value);
  factory ApprovalItemDecidedBy.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ApprovalItemDecidedByAgent {
  const ApprovalItemDecidedByAgent({required this.sessionId, required this.reason});

  factory ApprovalItemDecidedByAgent.fromJson(Object? json) {
    final o = JsonObject(json);
    return ApprovalItemDecidedByAgent(
      sessionId: o.required('sessionId', asString),
      reason: o.required('reason', asString),
    );
  }

  final String sessionId;
  final String reason;

  Map<String, Object?> toJson() => {
    'sessionId': sessionId,
    'reason': reason,
  };
}

/// 选 decision 后 harness 会记住的内容。scope 省略表示原生端没有给出生效范围。
final class ApprovalGrant {
  const ApprovalGrant({required this.decision, this.scope, required this.rules, this.directories, this.acceptEdits});

  factory ApprovalGrant.fromJson(Object? json) {
    final o = JsonObject(json);
    return ApprovalGrant(
      decision: o.required('decision', ApprovalGrantDecision.fromJson),
      scope: o.optional('scope', ApprovalGrantScope.fromJson),
      rules: o.required('rules', listOf(ApprovalRule.fromJson)),
      directories: o.optional('directories', listOf(asString)),
      acceptEdits: o.optional('acceptEdits', asBool),
    );
  }

  final ApprovalGrantDecision decision;
  final ApprovalGrantScope? scope;
  final List<ApprovalRule> rules;
  final List<String>? directories;
  final bool? acceptEdits;

  Map<String, Object?> toJson() => {
    'decision': decision.value,
    if (scope case final v?) 'scope': v.value,
    'rules': [for (final e in rules) e.toJson()],
    'directories': ?directories,
    'acceptEdits': ?acceptEdits,
  };
}

enum ApprovalGrantDecision {
  allowSession('allowSession'),
  allowAlways('allowAlways');

  const ApprovalGrantDecision(this.value);
  factory ApprovalGrantDecision.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum ApprovalGrantScope {
  session('session'),
  project('project'),
  user('user');

  const ApprovalGrantScope(this.value);
  factory ApprovalGrantScope.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 以后不再询问的操作。command 是完整命令，commandPrefix 是命令开头，host 是主机名，tool 是原生工具名或原生规则。
final class ApprovalRule {
  const ApprovalRule({required this.type, required this.value});

  factory ApprovalRule.fromJson(Object? json) {
    final o = JsonObject(json);
    return ApprovalRule(
      type: o.required('type', ApprovalRuleType.fromJson),
      value: o.required('value', asString),
    );
  }

  final ApprovalRuleType type;
  final String value;

  Map<String, Object?> toJson() => {
    'type': type.value,
    'value': value,
  };
}

enum ApprovalRuleType {
  command('command'),
  commandPrefix('commandPrefix'),
  host('host'),
  tool('tool');

  const ApprovalRuleType(this.value);
  factory ApprovalRuleType.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 用户作答所用的设备，由 daemon 按连接身份填写。deviceId 省略表示该客户端没有绑定所在电脑的 daemon。
final class AnswerDevice {
  const AnswerDevice({this.deviceId, required this.name});

  factory AnswerDevice.fromJson(Object? json) {
    final o = JsonObject(json);
    return AnswerDevice(
      deviceId: o.optional('deviceId', asString),
      name: o.required('name', asString),
    );
  }

  final String? deviceId;
  final String name;

  Map<String, Object?> toJson() => {
    'deviceId': ?deviceId,
    'name': name,
  };
}

final class QuestionItem implements SessionItem, RemoteCallbackRequest {
  const QuestionItem({required this.id, required this.turnId, required this.parentItemId, this.startedAt, this.endedAt, required this.status, required this.prompt, required this.options, required this.multiSelect, required this.allowFreeText, required this.secret, this.elicitation, this.canSkip, this.skipped, this.submission, this.answer, this.answeredOn});

  factory QuestionItem.fromJson(Object? json) {
    final o = JsonObject(json, 'question');
    return QuestionItem(
      id: o.required('id', asString),
      turnId: o.required('turnId', asString),
      parentItemId: o.required('parentItemId', asString),
      startedAt: o.optional('startedAt', asInt),
      endedAt: o.optional('endedAt', asInt),
      status: o.required('status', RequestStatus.fromJson),
      prompt: o.required('prompt', asString),
      options: o.required('options', listOf(QuestionOption.fromJson)),
      multiSelect: o.required('multiSelect', asBool),
      allowFreeText: o.required('allowFreeText', asBool),
      secret: o.required('secret', asBool),
      elicitation: o.optional('elicitation', McpElicitation.fromJson),
      canSkip: o.optional('canSkip', asBool),
      skipped: o.optional('skipped', asBool),
      submission: o.optional('submission', QuestionItemSubmission.fromJson),
      answer: o.optional('answer', QuestionAnswer.fromJson),
      answeredOn: o.optional('answeredOn', AnswerDevice.fromJson),
    );
  }

  @override
  final String id;
  @override
  final String turnId;
  @override
  final String parentItemId;
  @override
  final int? startedAt;
  @override
  final int? endedAt;
  final RequestStatus status;
  final String prompt;
  final List<QuestionOption> options;
  final bool multiSelect;
  final bool allowFreeText;
  final bool secret;
  final McpElicitation? elicitation;
  /// 普通问题可以由用户跳过。缺省时不提供跳过。
  final bool? canSkip;
  /// 用户已跳过。沿用 expired 状态让旧端也能移除待办。
  final bool? skipped;
  /// 异步回答尚未确认。pending 等待回执，expired 表示送达不明，密文不留答案。
  final QuestionItemSubmission? submission;
  final QuestionAnswer? answer;
  final AnswerDevice? answeredOn;

  @override
  Map<String, Object?> toJson() => {
    'type': 'question',
    'id': id,
    'turnId': turnId,
    'parentItemId': parentItemId,
    'startedAt': ?startedAt,
    'endedAt': ?endedAt,
    'status': status.value,
    'prompt': prompt,
    'options': [for (final e in options) e.toJson()],
    'multiSelect': multiSelect,
    'allowFreeText': allowFreeText,
    'secret': secret,
    if (elicitation case final v?) 'elicitation': v.toJson(),
    'canSkip': ?canSkip,
    'skipped': ?skipped,
    if (submission case final v?) 'submission': v.toJson(),
    if (answer case final v?) 'answer': v.toJson(),
    if (answeredOn case final v?) 'answeredOn': v.toJson(),
  };
}

final class QuestionOption {
  const QuestionOption({required this.id, required this.label, this.description});

  factory QuestionOption.fromJson(Object? json) {
    final o = JsonObject(json);
    return QuestionOption(
      id: o.required('id', asString),
      label: o.required('label', asString),
      description: o.optional('description', asString),
    );
  }

  final String id;
  final String label;
  final String? description;

  Map<String, Object?> toJson() => {
    'id': id,
    'label': label,
    'description': ?description,
  };
}

sealed class McpElicitation {
  factory McpElicitation.fromJson(Object? json) => switch (tagOf(json)) {
    'form' => McpForm.fromJson(json),
    'url' => McpUrl.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get serverName;
  Map<String, Object?> toJson();
}

final class McpForm implements McpElicitation {
  const McpForm({required this.serverName, required this.fields});

  factory McpForm.fromJson(Object? json) {
    final o = JsonObject(json, 'form');
    return McpForm(
      serverName: o.required('serverName', asString),
      fields: o.required('fields', mapOf(McpFormField.fromJson)),
    );
  }

  @override
  final String serverName;
  final Map<String, McpFormField> fields;

  @override
  Map<String, Object?> toJson() => {
    'type': 'form',
    'serverName': serverName,
    'fields': {for (final e in fields.entries) e.key: e.value.toJson()},
  };
}

final class McpFormField {
  const McpFormField({required this.kind, required this.label, this.description, this.required, this.options, this.minimum, this.maximum, this.minLength, this.maxLength, this.minItems, this.maxItems});

  factory McpFormField.fromJson(Object? json) {
    final o = JsonObject(json);
    return McpFormField(
      kind: o.required('kind', McpFormFieldKind.fromJson),
      label: o.required('label', asString),
      description: o.optional('description', asString),
      required: o.optional('required', asBool),
      options: o.optional('options', listOf(QuestionOption.fromJson)),
      minimum: o.optional('minimum', asNum),
      maximum: o.optional('maximum', asNum),
      minLength: o.optional('minLength', asInt),
      maxLength: o.optional('maxLength', asInt),
      minItems: o.optional('minItems', asInt),
      maxItems: o.optional('maxItems', asInt),
    );
  }

  final McpFormFieldKind kind;
  final String label;
  final String? description;
  final bool? required;
  final List<QuestionOption>? options;
  final num? minimum;
  final num? maximum;
  final int? minLength;
  final int? maxLength;
  final int? minItems;
  final int? maxItems;

  Map<String, Object?> toJson() => {
    'kind': kind.value,
    'label': label,
    'description': ?description,
    'required': ?required,
    if (options case final v?) 'options': [for (final e in v) e.toJson()],
    'minimum': ?minimum,
    'maximum': ?maximum,
    'minLength': ?minLength,
    'maxLength': ?maxLength,
    'minItems': ?minItems,
    'maxItems': ?maxItems,
  };
}

enum McpFormFieldKind {
  string('string'),
  number('number'),
  integer('integer'),
  boolean('boolean'),
  select('select'),
  multiSelect('multiSelect');

  const McpFormFieldKind(this.value);
  factory McpFormFieldKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class McpUrl implements McpElicitation {
  const McpUrl({required this.serverName, required this.url});

  factory McpUrl.fromJson(Object? json) {
    final o = JsonObject(json, 'url');
    return McpUrl(
      serverName: o.required('serverName', asString),
      url: o.required('url', asString),
    );
  }

  @override
  final String serverName;
  final String url;

  @override
  Map<String, Object?> toJson() => {
    'type': 'url',
    'serverName': serverName,
    'url': url,
  };
}

/// 异步回答尚未确认。pending 等待回执，expired 表示送达不明，密文不留答案。
final class QuestionItemSubmission {
  const QuestionItemSubmission({this.answer});

  factory QuestionItemSubmission.fromJson(Object? json) {
    final o = JsonObject(json);
    return QuestionItemSubmission(
      answer: o.optional('answer', QuestionAnswer.fromJson),
    );
  }

  final QuestionAnswer? answer;

  Map<String, Object?> toJson() => {
    if (answer case final v?) 'answer': v.toJson(),
  };
}

final class UsageUpdated implements SessionEvent {
  const UsageUpdated({required this.sessionId, required this.seq, required this.runId, required this.inputTokens, required this.outputTokens, this.contextUsedTokens, this.contextLimitTokens, this.contextReserveTokens, this.contextAutoCompactTokens, this.request, this.context, this.costUsd, this.cacheTtlSeconds, this.lastRequestAt});

  factory UsageUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'UsageUpdated');
    return UsageUpdated(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      runId: o.required('runId', asString),
      inputTokens: o.required('inputTokens', asInt),
      outputTokens: o.required('outputTokens', asInt),
      contextUsedTokens: o.optional('contextUsedTokens', asInt),
      contextLimitTokens: o.optional('contextLimitTokens', asInt),
      contextReserveTokens: o.optional('contextReserveTokens', asInt),
      contextAutoCompactTokens: o.optional('contextAutoCompactTokens', asInt),
      request: o.optional('request', UsageRequest.fromJson),
      context: o.optional('context', listOf(ContextCategory.fromJson)),
      costUsd: o.optional('costUsd', asNum),
      cacheTtlSeconds: o.optional('cacheTtlSeconds', asInt),
      lastRequestAt: o.optional('lastRequestAt', asInt),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final String runId;
  final int inputTokens;
  final int outputTokens;
  final int? contextUsedTokens;
  final int? contextLimitTokens;
  final int? contextReserveTokens;
  final int? contextAutoCompactTokens;
  final UsageRequest? request;
  final List<ContextCategory>? context;
  final num? costUsd;
  final int? cacheTtlSeconds;
  final int? lastRequestAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UsageUpdated',
    'sessionId': sessionId,
    'seq': seq,
    'runId': runId,
    'inputTokens': inputTokens,
    'outputTokens': outputTokens,
    'contextUsedTokens': ?contextUsedTokens,
    'contextLimitTokens': ?contextLimitTokens,
    'contextReserveTokens': ?contextReserveTokens,
    'contextAutoCompactTokens': ?contextAutoCompactTokens,
    if (request case final v?) 'request': v.toJson(),
    if (context case final v?) 'context': [for (final e in v) e.toJson()],
    'costUsd': ?costUsd,
    'cacheTtlSeconds': ?cacheTtlSeconds,
    'lastRequestAt': ?lastRequestAt,
  };
}

/// 一次模型请求。inputTokens 不含缓存读写。calls 表示 harness 只给出了这几次请求的合计。
final class UsageRequest {
  const UsageRequest({required this.at, this.model, required this.inputTokens, this.cacheReadTokens, this.cacheWriteTokens, this.outputTokens, this.durationMs, this.firstTokenMs, this.calls, this.subagent});

  factory UsageRequest.fromJson(Object? json) {
    final o = JsonObject(json);
    return UsageRequest(
      at: o.required('at', asInt),
      model: o.optional('model', asString),
      inputTokens: o.required('inputTokens', asInt),
      cacheReadTokens: o.optional('cacheReadTokens', asInt),
      cacheWriteTokens: o.optional('cacheWriteTokens', asInt),
      outputTokens: o.optional('outputTokens', asInt),
      durationMs: o.optional('durationMs', asInt),
      firstTokenMs: o.optional('firstTokenMs', asInt),
      calls: o.optional('calls', asInt),
      subagent: o.optional('subagent', asBool),
    );
  }

  final int at;
  final String? model;
  final int inputTokens;
  final int? cacheReadTokens;
  final int? cacheWriteTokens;
  final int? outputTokens;
  /// 从发出本次模型请求到回复结束的毫秒数，包含等待第一段输出的时间。
  final int? durationMs;
  /// 从发出本次模型请求到收到第一段输出的毫秒数，思考、正文和工具参数都算输出。
  final int? firstTokenMs;
  final int? calls;
  final bool? subagent;

  Map<String, Object?> toJson() => {
    'at': at,
    'model': ?model,
    'inputTokens': inputTokens,
    'cacheReadTokens': ?cacheReadTokens,
    'cacheWriteTokens': ?cacheWriteTokens,
    'outputTokens': ?outputTokens,
    'durationMs': ?durationMs,
    'firstTokenMs': ?firstTokenMs,
    'calls': ?calls,
    'subagent': ?subagent,
  };
}

final class ContextCategory {
  const ContextCategory({required this.name, required this.tokens});

  factory ContextCategory.fromJson(Object? json) {
    final o = JsonObject(json);
    return ContextCategory(
      name: o.required('name', asString),
      tokens: o.required('tokens', asInt),
    );
  }

  final String name;
  final int tokens;

  Map<String, Object?> toJson() => {
    'name': name,
    'tokens': tokens,
  };
}

final class DelegationTree implements CommandResult {
  const DelegationTree({required this.rootSessionId, required this.rootRuntimeId, required this.rootDeviceId, required this.delegations, this.incompleteDevices});

  factory DelegationTree.fromJson(Object? json) {
    final o = JsonObject(json, 'DelegationTree');
    return DelegationTree(
      rootSessionId: o.required('rootSessionId', asString),
      rootRuntimeId: o.required('rootRuntimeId', asString),
      rootDeviceId: o.required('rootDeviceId', asString),
      delegations: o.required('delegations', listOf(Delegation.fromJson)),
      incompleteDevices: o.optional('incompleteDevices', listOf(asString)),
    );
  }

  final String rootSessionId;
  final String rootRuntimeId;
  final String rootDeviceId;
  final List<Delegation> delegations;
  final List<String>? incompleteDevices;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DelegationTree',
    'rootSessionId': rootSessionId,
    'rootRuntimeId': rootRuntimeId,
    'rootDeviceId': rootDeviceId,
    'delegations': [for (final e in delegations) e.toJson()],
    'incompleteDevices': ?incompleteDevices,
  };
}

final class DelegationPage implements CommandResult {
  const DelegationPage({this.localSessionId, required this.items, this.nextCursor, this.note});

  factory DelegationPage.fromJson(Object? json) {
    final o = JsonObject(json, 'DelegationPage');
    return DelegationPage(
      localSessionId: o.optional('localSessionId', asString),
      items: o.required('items', listOf(DelegationPageItemsItem.fromJson)),
      nextCursor: o.optional('nextCursor', asString),
      note: o.optional('note', asString),
    );
  }

  final String? localSessionId;
  final List<DelegationPageItemsItem> items;
  final String? nextCursor;
  final String? note;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DelegationPage',
    'localSessionId': ?localSessionId,
    'items': [for (final e in items) e.toJson()],
    'nextCursor': ?nextCursor,
    'note': ?note,
  };
}

final class DelegationPageItemsItem {
  const DelegationPageItemsItem({this.revision, this.status, this.reason, this.text, this.cursor, this.excerpt});

  factory DelegationPageItemsItem.fromJson(Object? json) {
    final o = JsonObject(json, 'reply');
    return DelegationPageItemsItem(
      revision: o.optional('revision', asInt),
      status: o.optional('status', EndStatus.fromJson),
      reason: o.optional('reason', asString),
      text: o.optional('text', asString),
      cursor: o.optional('cursor', asString),
      excerpt: o.optional('excerpt', asString),
    );
  }

  final int? revision;
  final EndStatus? status;
  final String? reason;
  final String? text;
  final String? cursor;
  final String? excerpt;

  Map<String, Object?> toJson() => {
    'type': 'reply',
    'revision': ?revision,
    if (status case final v?) 'status': v.value,
    'reason': ?reason,
    'text': ?text,
    'cursor': ?cursor,
    'excerpt': ?excerpt,
  };
}

final class HistoryPage implements CommandResult {
  const HistoryPage({required this.sessionId, required this.messages, this.nextCursor});

  factory HistoryPage.fromJson(Object? json) {
    final o = JsonObject(json, 'HistoryPage');
    return HistoryPage(
      sessionId: o.required('sessionId', asString),
      messages: o.required('messages', listOf(HistoryMessage.fromJson)),
      nextCursor: o.optional('nextCursor', asString),
    );
  }

  final String sessionId;
  final List<HistoryMessage> messages;
  final String? nextCursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'HistoryPage',
    'sessionId': sessionId,
    'messages': [for (final e in messages) e.toJson()],
    'nextCursor': ?nextCursor,
  };
}

final class HistoryMessage {
  const HistoryMessage({required this.itemId, required this.role, required this.text});

  factory HistoryMessage.fromJson(Object? json) {
    final o = JsonObject(json);
    return HistoryMessage(
      itemId: o.required('itemId', asString),
      role: o.required('role', HistoryMessageRole.fromJson),
      text: o.required('text', asString),
    );
  }

  final String itemId;
  final HistoryMessageRole role;
  final String text;

  Map<String, Object?> toJson() => {
    'itemId': itemId,
    'role': role.value,
    'text': text,
  };
}

enum HistoryMessageRole {
  user('user'),
  assistant('assistant');

  const HistoryMessageRole(this.value);
  factory HistoryMessageRole.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class HandoffPreview implements CommandResult {
  const HandoffPreview({required this.fromSessionId, required this.sections, required this.estimatedTokens});

  factory HandoffPreview.fromJson(Object? json) {
    final o = JsonObject(json, 'HandoffPreview');
    return HandoffPreview(
      fromSessionId: o.required('fromSessionId', asString),
      sections: o.required('sections', listOf(ContextSection.fromJson)),
      estimatedTokens: o.required('estimatedTokens', asInt),
    );
  }

  final String fromSessionId;
  final List<ContextSection> sections;
  final int estimatedTokens;

  @override
  Map<String, Object?> toJson() => {
    'type': 'HandoffPreview',
    'fromSessionId': fromSessionId,
    'sections': [for (final e in sections) e.toJson()],
    'estimatedTokens': estimatedTokens,
  };
}

final class AttachmentUpload implements CommandResult {
  const AttachmentUpload({required this.received, this.attachment});

  factory AttachmentUpload.fromJson(Object? json) {
    final o = JsonObject(json, 'AttachmentUpload');
    return AttachmentUpload(
      received: o.required('received', asInt),
      attachment: o.optional('attachment', Attachment.fromJson),
    );
  }

  final int received;
  final Attachment? attachment;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AttachmentUpload',
    'received': received,
    if (attachment case final v?) 'attachment': v.toJson(),
  };
}

final class AttachmentData implements CommandResult {
  const AttachmentData({required this.attachment, required this.offset, required this.data});

  factory AttachmentData.fromJson(Object? json) {
    final o = JsonObject(json, 'AttachmentData');
    return AttachmentData(
      attachment: o.required('attachment', Attachment.fromJson),
      offset: o.required('offset', asInt),
      data: o.required('data', asString),
    );
  }

  final Attachment attachment;
  final int offset;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AttachmentData',
    'attachment': attachment.toJson(),
    'offset': offset,
    'data': data,
  };
}

final class SessionImageData implements CommandResult {
  const SessionImageData({required this.version, required this.mimeType, required this.size, required this.offset, required this.data});

  factory SessionImageData.fromJson(Object? json) {
    final o = JsonObject(json, 'SessionImageData');
    return SessionImageData(
      version: o.required('version', asString),
      mimeType: o.required('mimeType', SessionImageDataMimeType.fromJson),
      size: o.required('size', asInt),
      offset: o.required('offset', asInt),
      data: o.required('data', asString),
    );
  }

  final String version;
  final SessionImageDataMimeType mimeType;
  final int size;
  final int offset;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SessionImageData',
    'version': version,
    'mimeType': mimeType.value,
    'size': size,
    'offset': offset,
    'data': data,
  };
}

enum SessionImageDataMimeType {
  imagePng('image/png'),
  imageJpeg('image/jpeg'),
  imageWebp('image/webp'),
  imageGif('image/gif');

  const SessionImageDataMimeType(this.value);
  factory SessionImageDataMimeType.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ArtifactList implements CommandResult {
  const ArtifactList({required this.artifacts});

  factory ArtifactList.fromJson(Object? json) {
    final o = JsonObject(json, 'ArtifactList');
    return ArtifactList(
      artifacts: o.required('artifacts', listOf(ArtifactSummary.fromJson)),
    );
  }

  final List<ArtifactSummary> artifacts;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ArtifactList',
    'artifacts': [for (final e in artifacts) e.toJson()],
  };
}

final class TodoList implements CommandResult {
  const TodoList({required this.todos, this.nextCursor});

  factory TodoList.fromJson(Object? json) {
    final o = JsonObject(json, 'TodoList');
    return TodoList(
      todos: o.required('todos', listOf(TodoSummary.fromJson)),
      nextCursor: o.optional('nextCursor', asString),
    );
  }

  final List<TodoSummary> todos;
  final String? nextCursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'TodoList',
    'todos': [for (final e in todos) e.toJson()],
    'nextCursor': ?nextCursor,
  };
}

final class ResourceGranted implements CommandResult {
  const ResourceGranted({required this.source});

  factory ResourceGranted.fromJson(Object? json) {
    final o = JsonObject(json, 'ResourceGranted');
    return ResourceGranted(
      source: o.required('source', ResourceSource.fromJson),
    );
  }

  final ResourceSource source;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResourceGranted',
    'source': source.toJson(),
  };
}

final class NoteList implements CommandResult {
  const NoteList({required this.notes, this.nextCursor});

  factory NoteList.fromJson(Object? json) {
    final o = JsonObject(json, 'NoteList');
    return NoteList(
      notes: o.required('notes', listOf(NoteSummary.fromJson)),
      nextCursor: o.optional('nextCursor', asString),
    );
  }

  final List<NoteSummary> notes;
  final String? nextCursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'NoteList',
    'notes': [for (final e in notes) e.toJson()],
    'nextCursor': ?nextCursor,
  };
}

final class NoteSummary {
  const NoteSummary({required this.id, required this.title, required this.kind, this.url, this.site, this.author, this.publishedDate, this.summary, this.coverPath, required this.imageCount, required this.totalBytes, required this.projects, required this.sessions, required this.createdAt, required this.updatedAt});

  factory NoteSummary.fromJson(Object? json) {
    final o = JsonObject(json);
    return NoteSummary(
      id: o.required('id', asString),
      title: o.required('title', asString),
      kind: o.required('kind', NoteKind.fromJson),
      url: o.optional('url', asString),
      site: o.optional('site', asString),
      author: o.optional('author', asString),
      publishedDate: o.optional('publishedDate', asString),
      summary: o.optional('summary', asString),
      coverPath: o.optional('coverPath', asString),
      imageCount: o.required('imageCount', asInt),
      totalBytes: o.required('totalBytes', asInt),
      projects: o.required('projects', listOf(WorkbenchProject.fromJson)),
      sessions: o.required('sessions', listOf(WorkbenchSession.fromJson)),
      createdAt: o.required('createdAt', asInt),
      updatedAt: o.required('updatedAt', asInt),
    );
  }

  final String id;
  final String title;
  final NoteKind kind;
  final String? url;
  final String? site;
  final String? author;
  final String? publishedDate;
  final String? summary;
  final String? coverPath;
  final int imageCount;
  final int totalBytes;
  final List<WorkbenchProject> projects;
  final List<WorkbenchSession> sessions;
  final int createdAt;
  final int updatedAt;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'kind': kind.value,
    'url': ?url,
    'site': ?site,
    'author': ?author,
    'publishedDate': ?publishedDate,
    'summary': ?summary,
    'coverPath': ?coverPath,
    'imageCount': imageCount,
    'totalBytes': totalBytes,
    'projects': [for (final e in projects) e.toJson()],
    'sessions': [for (final e in sessions) e.toJson()],
    'createdAt': createdAt,
    'updatedAt': updatedAt,
  };
}

final class NotePreview implements CommandResult {
  const NotePreview({required this.draftId, required this.title, this.site, this.author, this.publishedDate, this.summary, this.coverPath, required this.imageCount, required this.method});

  factory NotePreview.fromJson(Object? json) {
    final o = JsonObject(json, 'NotePreview');
    return NotePreview(
      draftId: o.required('draftId', asString),
      title: o.required('title', asString),
      site: o.optional('site', asString),
      author: o.optional('author', asString),
      publishedDate: o.optional('publishedDate', asString),
      summary: o.optional('summary', asString),
      coverPath: o.optional('coverPath', asString),
      imageCount: o.required('imageCount', asInt),
      method: o.required('method', NoteFetchMethod.fromJson),
    );
  }

  final String draftId;
  final String title;
  final String? site;
  final String? author;
  final String? publishedDate;
  final String? summary;
  final String? coverPath;
  final int imageCount;
  final NoteFetchMethod method;

  @override
  Map<String, Object?> toJson() => {
    'type': 'NotePreview',
    'draftId': draftId,
    'title': title,
    'site': ?site,
    'author': ?author,
    'publishedDate': ?publishedDate,
    'summary': ?summary,
    'coverPath': ?coverPath,
    'imageCount': imageCount,
    'method': method.value,
  };
}

final class NoteResult implements CommandResult {
  const NoteResult({required this.note});

  factory NoteResult.fromJson(Object? json) {
    final o = JsonObject(json, 'NoteResult');
    return NoteResult(
      note: o.required('note', NoteSummary.fromJson),
    );
  }

  final NoteSummary note;

  @override
  Map<String, Object?> toJson() => {
    'type': 'NoteResult',
    'note': note.toJson(),
  };
}

final class SessionInjections implements CommandResult {
  const SessionInjections({this.contextDetails, required this.sessionId, required this.delegationToolsEnabled, this.partnerToolsEnabled, this.sessionDelegationTools, this.globalDelegationTools, required this.estimated, required this.items, required this.totalEstimatedTokens});

  factory SessionInjections.fromJson(Object? json) {
    final o = JsonObject(json, 'SessionInjections');
    return SessionInjections(
      contextDetails: o.optional('contextDetails', ContextDetails.fromJson),
      sessionId: o.required('sessionId', asString),
      delegationToolsEnabled: o.required('delegationToolsEnabled', asBool),
      partnerToolsEnabled: o.optional('partnerToolsEnabled', asBool),
      sessionDelegationTools: o.optional('sessionDelegationTools', asBool),
      globalDelegationTools: o.optional('globalDelegationTools', asBool),
      estimated: o.required('estimated', asBool),
      items: o.required('items', listOf(Injection.fromJson)),
      totalEstimatedTokens: o.required('totalEstimatedTokens', asInt),
    );
  }

  final ContextDetails? contextDetails;
  final String sessionId;
  final bool delegationToolsEnabled;
  /// 委派工具只因用户 @ 搭档而注入，只能派给 @ 过的搭档。为 true 时 delegationToolsEnabled 是 false。
  final bool? partnerToolsEnabled;
  final bool? sessionDelegationTools;
  final bool? globalDelegationTools;
  final bool estimated;
  final List<Injection> items;
  final int totalEstimatedTokens;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SessionInjections',
    if (contextDetails case final v?) 'contextDetails': v.toJson(),
    'sessionId': sessionId,
    'delegationToolsEnabled': delegationToolsEnabled,
    'partnerToolsEnabled': ?partnerToolsEnabled,
    'sessionDelegationTools': ?sessionDelegationTools,
    'globalDelegationTools': ?globalDelegationTools,
    'estimated': estimated,
    'items': [for (final e in items) e.toJson()],
    'totalEstimatedTokens': totalEstimatedTokens,
  };
}

final class ContextDetails {
  const ContextDetails({this.usedTokens, this.categories, this.definitions});

  factory ContextDetails.fromJson(Object? json) {
    final o = JsonObject(json);
    return ContextDetails(
      usedTokens: o.optional('usedTokens', asInt),
      categories: o.optional('categories', listOf(ContextGroup.fromJson)),
      definitions: o.optional('definitions', listOf(ContextGroup.fromJson)),
    );
  }

  final int? usedTokens;
  final List<ContextGroup>? categories;
  /// 可加载的定义估算，不能和实际占用相加。
  final List<ContextGroup>? definitions;

  Map<String, Object?> toJson() => {
    'usedTokens': ?usedTokens,
    if (categories case final v?) 'categories': [for (final e in v) e.toJson()],
    if (definitions case final v?) 'definitions': [for (final e in v) e.toJson()],
  };
}

final class ContextGroup {
  const ContextGroup({required this.name, required this.items, this.partial});

  factory ContextGroup.fromJson(Object? json) {
    final o = JsonObject(json);
    return ContextGroup(
      name: o.required('name', asString),
      items: o.required('items', listOf(ContextCategory.fromJson)),
      partial: o.optional('partial', asBool),
    );
  }

  final String name;
  final List<ContextCategory> items;
  final bool? partial;

  Map<String, Object?> toJson() => {
    'name': name,
    'items': [for (final e in items) e.toJson()],
    'partial': ?partial,
  };
}

final class Injection {
  const Injection({required this.kind, required this.source, required this.name, required this.estimatedTokens});

  factory Injection.fromJson(Object? json) {
    final o = JsonObject(json);
    return Injection(
      kind: o.required('kind', asString),
      source: o.required('source', asString),
      name: o.required('name', asString),
      estimatedTokens: o.required('estimatedTokens', asInt),
    );
  }

  final String kind;
  /// 插件注入使用 plugin:<id>。
  final String source;
  final String name;
  final int estimatedTokens;

  Map<String, Object?> toJson() => {
    'kind': kind,
    'source': source,
    'name': name,
    'estimatedTokens': estimatedTokens,
  };
}

final class GlobalDelegationTools implements CommandResult {
  const GlobalDelegationTools({required this.enabled, this.requireApproval});

  factory GlobalDelegationTools.fromJson(Object? json) {
    final o = JsonObject(json, 'GlobalDelegationTools');
    return GlobalDelegationTools(
      enabled: o.required('enabled', asBool),
      requireApproval: o.optional('requireApproval', asBool),
    );
  }

  final bool enabled;
  /// 协作需要审批。旧 daemon 不返回，客户端据此隐藏开关。
  final bool? requireApproval;

  @override
  Map<String, Object?> toJson() => {
    'type': 'GlobalDelegationTools',
    'enabled': enabled,
    'requireApproval': ?requireApproval,
  };
}

final class AgentApproval implements CommandResult {
  const AgentApproval({required this.sessions, required this.superAgent});

  factory AgentApproval.fromJson(Object? json) {
    final o = JsonObject(json, 'AgentApproval');
    return AgentApproval(
      sessions: o.required('sessions', asBool),
      superAgent: o.required('superAgent', asBool),
    );
  }

  final bool sessions;
  final bool superAgent;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AgentApproval',
    'sessions': sessions,
    'superAgent': superAgent,
  };
}

final class AssistSettings implements CommandResult {
  const AssistSettings({required this.title, this.suggestion});

  factory AssistSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'AssistSettings');
    return AssistSettings(
      title: o.required('title', AssistModel.fromJson),
      suggestion: o.optional('suggestion', AssistModel.fromJson),
    );
  }

  final AssistModel title;
  final AssistModel? suggestion;

  @override
  Map<String, Object?> toJson() => {
    'type': 'AssistSettings',
    'title': title.toJson(),
    if (suggestion case final v?) 'suggestion': v.toJson(),
  };
}

final class InputSuggestion implements CommandResult {
  const InputSuggestion({this.text});

  factory InputSuggestion.fromJson(Object? json) {
    final o = JsonObject(json, 'InputSuggestion');
    return InputSuggestion(
      text: o.optional('text', asString),
    );
  }

  final String? text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'InputSuggestion',
    'text': ?text,
  };
}

final class CommandList implements CommandResult {
  const CommandList({required this.commands, this.incomplete});

  factory CommandList.fromJson(Object? json) {
    final o = JsonObject(json, 'CommandList');
    return CommandList(
      commands: o.required('commands', listOf(InputCommand.fromJson)),
      incomplete: o.optional('incomplete', asBool),
    );
  }

  final List<InputCommand> commands;
  /// Runtime 自己的命令暂时没有列出。
  final bool? incomplete;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CommandList',
    'commands': [for (final e in commands) e.toJson()],
    'incomplete': ?incomplete,
  };
}

final class InputCommand {
  const InputCommand({required this.source, required this.name, this.text, this.description, this.argumentHint, this.pluginId});

  factory InputCommand.fromJson(Object? json) {
    final o = JsonObject(json);
    return InputCommand(
      source: o.required('source', InputCommandSource.fromJson),
      name: o.required('name', asString),
      text: o.optional('text', asString),
      description: o.optional('description', asString),
      argumentHint: o.optional('argumentHint', asString),
      pluginId: o.optional('pluginId', asString),
    );
  }

  final InputCommandSource source;
  final String name;
  /// 选中后填在消息开头的文字。tenon 命令由客户端执行，省略此项。
  final String? text;
  final String? description;
  final String? argumentHint;
  final String? pluginId;

  Map<String, Object?> toJson() => {
    'source': source.value,
    'name': name,
    'text': ?text,
    'description': ?description,
    'argumentHint': ?argumentHint,
    'pluginId': ?pluginId,
  };
}

enum InputCommandSource {
  tenon('tenon'),
  plugin('plugin'),
  runtime('runtime'),
  skill('skill');

  const InputCommandSource(this.value);
  factory InputCommandSource.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class FileMatches implements CommandResult {
  const FileMatches({required this.paths});

  factory FileMatches.fromJson(Object? json) {
    final o = JsonObject(json, 'FileMatches');
    return FileMatches(
      paths: o.required('paths', listOf(asString)),
    );
  }

  /// 相对项目目录的文件路径，最相关的在前。
  final List<String> paths;

  @override
  Map<String, Object?> toJson() => {
    'type': 'FileMatches',
    'paths': paths,
  };
}

final class MessageMatches implements CommandResult {
  const MessageMatches({required this.matches, this.moreSessionIds, required this.hasMore});

  factory MessageMatches.fromJson(Object? json) {
    final o = JsonObject(json, 'MessageMatches');
    return MessageMatches(
      matches: o.required('matches', listOf(MessageMatch.fromJson)),
      moreSessionIds: o.optional('moreSessionIds', listOf(asString)),
      hasMore: o.required('hasMore', asBool),
    );
  }

  final List<MessageMatch> matches;
  /// 全局搜索中已列出且仍有未显示命中的对话。
  final List<String>? moreSessionIds;
  final bool hasMore;

  @override
  Map<String, Object?> toJson() => {
    'type': 'MessageMatches',
    'matches': [for (final e in matches) e.toJson()],
    'moreSessionIds': ?moreSessionIds,
    'hasMore': hasMore,
  };
}

final class MessageMatch {
  const MessageMatch({required this.sessionId, required this.itemId, required this.role, this.startedAt, required this.snippet, required this.matchStart, required this.matchEnd, this.archived, this.projectId, this.title});

  factory MessageMatch.fromJson(Object? json) {
    final o = JsonObject(json);
    return MessageMatch(
      sessionId: o.required('sessionId', asString),
      itemId: o.required('itemId', asString),
      role: o.required('role', MessageMatchRole.fromJson),
      startedAt: o.optional('startedAt', asInt),
      snippet: o.required('snippet', asString),
      matchStart: o.required('matchStart', asInt),
      matchEnd: o.required('matchEnd', asInt),
      archived: o.optional('archived', asBool),
      projectId: o.optional('projectId', asString),
      title: o.optional('title', asString),
    );
  }

  final String sessionId;
  final String itemId;
  final MessageMatchRole role;
  /// 旧数据没有记录时省略。
  final int? startedAt;
  final String snippet;
  /// 片段内的 UTF-16 起始下标。
  final int matchStart;
  /// 片段内的 UTF-16 结束下标，不含。
  final int matchEnd;
  final bool? archived;
  final String? projectId;
  final String? title;

  Map<String, Object?> toJson() => {
    'sessionId': sessionId,
    'itemId': itemId,
    'role': role.value,
    'startedAt': ?startedAt,
    'snippet': snippet,
    'matchStart': matchStart,
    'matchEnd': matchEnd,
    'archived': ?archived,
    'projectId': ?projectId,
    'title': ?title,
  };
}

enum MessageMatchRole {
  user('user'),
  assistant('assistant');

  const MessageMatchRole(this.value);
  factory MessageMatchRole.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class ProjectRemoved implements CommandResult {
  const ProjectRemoved({required this.superAgentIds});

  factory ProjectRemoved.fromJson(Object? json) {
    final o = JsonObject(json, 'ProjectRemoved');
    return ProjectRemoved(
      superAgentIds: o.required('superAgentIds', listOf(asString)),
    );
  }

  /// 负责范围因此缩小的 Super Agent 会话。
  final List<String> superAgentIds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ProjectRemoved',
    'superAgentIds': superAgentIds,
  };
}

final class SessionDeleted implements CommandResult {
  const SessionDeleted({required this.sessionIds});

  factory SessionDeleted.fromJson(Object? json) {
    final o = JsonObject(json, 'SessionDeleted');
    return SessionDeleted(
      sessionIds: o.required('sessionIds', listOf(asString)),
    );
  }

  /// 本次一并永久删除的所有本机会话 ID。
  final List<String> sessionIds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SessionDeleted',
    'sessionIds': sessionIds,
  };
}

final class UsageRequestPage implements CommandResult {
  const UsageRequestPage({this.overview, required this.requests, this.nextCursor});

  factory UsageRequestPage.fromJson(Object? json) {
    final o = JsonObject(json, 'UsageRequestPage');
    return UsageRequestPage(
      overview: o.optional('overview', SessionUsageOverview.fromJson),
      requests: o.required('requests', listOf(UsageRecord.fromJson)),
      nextCursor: o.optional('nextCursor', asString),
    );
  }

  final SessionUsageOverview? overview;
  final List<UsageRecord> requests;
  final String? nextCursor;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UsageRequestPage',
    if (overview case final v?) 'overview': v.toJson(),
    'requests': [for (final e in requests) e.toJson()],
    'nextCursor': ?nextCursor,
  };
}

final class SessionUsageOverview {
  const SessionUsageOverview({this.total, this.turn, this.turnId, required this.limited});

  factory SessionUsageOverview.fromJson(Object? json) {
    final o = JsonObject(json);
    return SessionUsageOverview(
      total: o.optional('total', UsageMetrics.fromJson),
      turn: o.optional('turn', UsageMetrics.fromJson),
      turnId: o.optional('turnId', asString),
      limited: o.required('limited', asBool),
    );
  }

  final UsageMetrics? total;
  final UsageMetrics? turn;
  final String? turnId;
  final bool limited;

  Map<String, Object?> toJson() => {
    if (total case final v?) 'total': v.toJson(),
    if (turn case final v?) 'turn': v.toJson(),
    'turnId': ?turnId,
    'limited': limited,
  };
}

/// 输入含缓存读写，子 Agent 计入用量。首字取主线可测样本的中位数，速度按主线有效生成时间加权。
final class UsageMetrics {
  const UsageMetrics({required this.requests, this.subagentRequests, required this.input, required this.fresh, this.cached, this.output, this.hitRate, this.speed, this.firstTokenMs, this.timedRequests, this.waitRequests, required this.partialOutput});

  factory UsageMetrics.fromJson(Object? json) {
    final o = JsonObject(json);
    return UsageMetrics(
      requests: o.required('requests', asInt),
      subagentRequests: o.optional('subagentRequests', asInt),
      input: o.required('input', asInt),
      fresh: o.required('fresh', asInt),
      cached: o.optional('cached', asInt),
      output: o.optional('output', asInt),
      hitRate: o.optional('hitRate', asNum),
      speed: o.optional('speed', asNum),
      firstTokenMs: o.optional('firstTokenMs', asNum),
      timedRequests: o.optional('timedRequests', asInt),
      waitRequests: o.optional('waitRequests', asInt),
      partialOutput: o.required('partialOutput', asBool),
    );
  }

  final int requests;
  final int? subagentRequests;
  final int input;
  final int fresh;
  final int? cached;
  final int? output;
  final num? hitRate;
  final num? speed;
  final num? firstTokenMs;
  final int? timedRequests;
  final int? waitRequests;
  final bool partialOutput;

  Map<String, Object?> toJson() => {
    'requests': requests,
    'subagentRequests': ?subagentRequests,
    'input': input,
    'fresh': fresh,
    'cached': ?cached,
    'output': ?output,
    'hitRate': ?hitRate,
    'speed': ?speed,
    'firstTokenMs': ?firstTokenMs,
    'timedRequests': ?timedRequests,
    'waitRequests': ?waitRequests,
    'partialOutput': partialOutput,
  };
}

final class UsageRecord {
  const UsageRecord({required this.sessionId, this.childSessionId, this.parentTurnId, required this.runtimeId, required this.runId, this.turnId, this.nativeSessionId, this.projectPath, required this.request});

  factory UsageRecord.fromJson(Object? json) {
    final o = JsonObject(json);
    return UsageRecord(
      sessionId: o.required('sessionId', asString),
      childSessionId: o.optional('childSessionId', asString),
      parentTurnId: o.optional('parentTurnId', asString),
      runtimeId: o.required('runtimeId', asString),
      runId: o.required('runId', asString),
      turnId: o.optional('turnId', asString),
      nativeSessionId: o.optional('nativeSessionId', asString),
      projectPath: o.optional('projectPath', asString),
      request: o.required('request', UsageRequest.fromJson),
    );
  }

  final String sessionId;
  final String? childSessionId;
  /// 原生子 Agent 在主对话中所属的轮次。turnId 仍为它自己的轮次。
  final String? parentTurnId;
  final String runtimeId;
  final String runId;
  final String? turnId;
  /// 这次请求所属 Run 的原生会话 ID，用来对应 harness 自己的记录。
  final String? nativeSessionId;
  /// 会话所属项目的目录，无项目会话省略。
  final String? projectPath;
  final UsageRequest request;

  Map<String, Object?> toJson() => {
    'sessionId': sessionId,
    'childSessionId': ?childSessionId,
    'parentTurnId': ?parentTurnId,
    'runtimeId': runtimeId,
    'runId': runId,
    'turnId': ?turnId,
    'nativeSessionId': ?nativeSessionId,
    'projectPath': ?projectPath,
    'request': request.toJson(),
  };
}

final class UsageSummary implements CommandResult {
  const UsageSummary({required this.groups});

  factory UsageSummary.fromJson(Object? json) {
    final o = JsonObject(json, 'UsageSummary');
    return UsageSummary(
      groups: o.required('groups', listOf(UsageGroup.fromJson)),
    );
  }

  final List<UsageGroup> groups;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UsageSummary',
    'groups': [for (final e in groups) e.toJson()],
  };
}

/// key 是分组所用的会话、Runtime 或模型，harness 未报告模型时省略。
final class UsageGroup {
  const UsageGroup({this.key, required this.main, required this.subagents});

  factory UsageGroup.fromJson(Object? json) {
    final o = JsonObject(json);
    return UsageGroup(
      key: o.optional('key', asString),
      main: o.required('main', UsageTotals.fromJson),
      subagents: o.required('subagents', UsageTotals.fromJson),
    );
  }

  final String? key;
  final UsageTotals main;
  final UsageTotals subagents;

  Map<String, Object?> toJson() => {
    'key': ?key,
    'main': main.toJson(),
    'subagents': subagents.toJson(),
  };
}

final class UsageTotals {
  const UsageTotals({required this.requests, required this.inputTokens, required this.cacheReadTokens, required this.cacheWriteTokens, required this.outputTokens});

  factory UsageTotals.fromJson(Object? json) {
    final o = JsonObject(json);
    return UsageTotals(
      requests: o.required('requests', asInt),
      inputTokens: o.required('inputTokens', asInt),
      cacheReadTokens: o.required('cacheReadTokens', asInt),
      cacheWriteTokens: o.required('cacheWriteTokens', asInt),
      outputTokens: o.required('outputTokens', asInt),
    );
  }

  final int requests;
  final int inputTokens;
  final int cacheReadTokens;
  final int cacheWriteTokens;
  final int outputTokens;

  Map<String, Object?> toJson() => {
    'requests': requests,
    'inputTokens': inputTokens,
    'cacheReadTokens': cacheReadTokens,
    'cacheWriteTokens': cacheWriteTokens,
    'outputTokens': outputTokens,
  };
}

final class ContextStatus implements CommandResult {
  const ContextStatus({required this.sessionId, required this.canRefresh, required this.suggestRefresh, required this.autoRefresh, this.usedTokens, this.limitTokens, this.cacheExpiresAt});

  factory ContextStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'ContextStatus');
    return ContextStatus(
      sessionId: o.required('sessionId', asString),
      canRefresh: o.required('canRefresh', asBool),
      suggestRefresh: o.required('suggestRefresh', asBool),
      autoRefresh: o.required('autoRefresh', asBool),
      usedTokens: o.optional('usedTokens', asInt),
      limitTokens: o.optional('limitTokens', asInt),
      cacheExpiresAt: o.optional('cacheExpiresAt', asInt),
    );
  }

  final String sessionId;
  final bool canRefresh;
  final bool suggestRefresh;
  final bool autoRefresh;
  final int? usedTokens;
  final int? limitTokens;
  final int? cacheExpiresAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ContextStatus',
    'sessionId': sessionId,
    'canRefresh': canRefresh,
    'suggestRefresh': suggestRefresh,
    'autoRefresh': autoRefresh,
    'usedTokens': ?usedTokens,
    'limitTokens': ?limitTokens,
    'cacheExpiresAt': ?cacheExpiresAt,
  };
}

/// autoRefreshPercent 为 100 时关闭自动更换。
final class ContextSettings implements CommandResult {
  const ContextSettings({required this.autoRefreshPercent});

  factory ContextSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'ContextSettings');
    return ContextSettings(
      autoRefreshPercent: o.required('autoRefreshPercent', asInt),
    );
  }

  final int autoRefreshPercent;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ContextSettings',
    'autoRefreshPercent': autoRefreshPercent,
  };
}

final class InstructionSettings implements CommandResult {
  const InstructionSettings({required this.base, this.questionCards});

  factory InstructionSettings.fromJson(Object? json) {
    final o = JsonObject(json, 'InstructionSettings');
    return InstructionSettings(
      base: o.required('base', asBool),
      questionCards: o.optional('questionCards', asBool),
    );
  }

  final bool base;
  final bool? questionCards;

  @override
  Map<String, Object?> toJson() => {
    'type': 'InstructionSettings',
    'base': base,
    'questionCards': ?questionCards,
  };
}

final class ProxySettings implements CommandResult {
  const ProxySettings({required this.system});

  factory ProxySettings.fromJson(Object? json) {
    final o = JsonObject(json, 'ProxySettings');
    return ProxySettings(
      system: o.required('system', asBool),
    );
  }

  final bool system;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ProxySettings',
    'system': system,
  };
}

final class PartnerList implements CommandResult {
  const PartnerList({required this.partners});

  factory PartnerList.fromJson(Object? json) {
    final o = JsonObject(json, 'PartnerList');
    return PartnerList(
      partners: o.required('partners', listOf(Partner.fromJson)),
    );
  }

  final List<Partner> partners;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PartnerList',
    'partners': [for (final e in partners) e.toJson()],
  };
}

final class PeerIdentity implements CommandResult {
  const PeerIdentity({required this.peerId, required this.deviceId, required this.name});

  factory PeerIdentity.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerIdentity');
    return PeerIdentity(
      peerId: o.required('peerId', asString),
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
    );
  }

  final String peerId;
  final String deviceId;
  final String name;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerIdentity',
    'peerId': peerId,
    'deviceId': deviceId,
    'name': name,
  };
}

final class PeerTarget implements CommandResult {
  const PeerTarget({required this.peerId, required this.deviceId, required this.name, required this.state, required this.outboundEnabled, this.outboundRegistered, this.access, this.features, this.error});

  factory PeerTarget.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerTarget');
    return PeerTarget(
      peerId: o.required('peerId', asString),
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
      state: o.required('state', PeerTargetState.fromJson),
      outboundEnabled: o.required('outboundEnabled', asBool),
      outboundRegistered: o.optional('outboundRegistered', asBool),
      access: o.optional('access', PeerAccess.fromJson),
      features: o.optional('features', PeerFeatures.fromJson),
      error: o.optional('error', asString),
    );
  }

  final String peerId;
  final String deviceId;
  final String name;
  final PeerTargetState state;
  final bool outboundEnabled;
  final bool? outboundRegistered;
  final PeerAccess? access;
  final PeerFeatures? features;
  final String? error;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerTarget',
    'peerId': peerId,
    'deviceId': deviceId,
    'name': name,
    'state': state.value,
    'outboundEnabled': outboundEnabled,
    'outboundRegistered': ?outboundRegistered,
    if (access case final v?) 'access': v.value,
    if (features case final v?) 'features': v.toJson(),
    'error': ?error,
  };
}

enum PeerTargetState {
  disabled('disabled'),
  connecting('connecting'),
  online('online'),
  offline('offline'),
  error('error');

  const PeerTargetState(this.value);
  factory PeerTargetState.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PeerList implements CommandResult {
  const PeerList({required this.peers});

  factory PeerList.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerList');
    return PeerList(
      peers: o.required('peers', listOf(PeerTarget.fromJson)),
    );
  }

  final List<PeerTarget> peers;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerList',
    'peers': [for (final e in peers) e.toJson()],
  };
}

final class PeerGrant implements CommandResult {
  const PeerGrant({required this.peerId, required this.enabled, required this.access, required this.projectOverrides, required this.policyRevision});

  factory PeerGrant.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerGrant');
    return PeerGrant(
      peerId: o.required('peerId', asString),
      enabled: o.required('enabled', asBool),
      access: o.required('access', PeerAccess.fromJson),
      projectOverrides: o.required('projectOverrides', strictListOf(ProjectGrant.fromJson)),
      policyRevision: o.required('policyRevision', asInt),
    );
  }

  final String peerId;
  final bool enabled;
  final PeerAccess access;
  final List<ProjectGrant> projectOverrides;
  final int policyRevision;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerGrant',
    'peerId': peerId,
    'enabled': enabled,
    'access': access.value,
    'projectOverrides': [for (final e in projectOverrides) e.toJson()],
    'policyRevision': policyRevision,
  };
}

final class DelegationTargets implements CommandResult {
  const DelegationTargets({required this.targets, this.peers});

  factory DelegationTargets.fromJson(Object? json) {
    final o = JsonObject(json, 'DelegationTargets');
    return DelegationTargets(
      targets: o.required('targets', listOf(DelegationTarget.fromJson)),
      peers: o.optional('peers', listOf(DelegationPeer.fromJson)),
    );
  }

  final List<DelegationTarget> targets;
  final List<DelegationPeer>? peers;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DelegationTargets',
    'targets': [for (final e in targets) e.toJson()],
    if (peers case final v?) 'peers': [for (final e in v) e.toJson()],
  };
}

final class DelegationTarget {
  const DelegationTarget({required this.peerId, required this.deviceId, required this.runtime, this.projectId, this.projectName, this.match, required this.access});

  factory DelegationTarget.fromJson(Object? json) {
    final o = JsonObject(json);
    return DelegationTarget(
      peerId: o.required('peerId', asString),
      deviceId: o.required('deviceId', asString),
      runtime: o.required('runtime', Runtime.fromJson),
      projectId: o.optional('projectId', asString),
      projectName: o.optional('projectName', asString),
      match: o.optional('match', DelegationTargetMatch.fromJson),
      access: o.required('access', PeerAccess.fromJson),
    );
  }

  final String peerId;
  final String deviceId;
  final Runtime runtime;
  final String? projectId;
  final String? projectName;
  final DelegationTargetMatch? match;
  final PeerAccess access;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
    'deviceId': deviceId,
    'runtime': runtime.toJson(),
    'projectId': ?projectId,
    'projectName': ?projectName,
    if (match case final v?) 'match': v.value,
    'access': access.value,
  };
}

enum DelegationTargetMatch {
  repository('repository'),
  explicit('explicit');

  const DelegationTargetMatch(this.value);
  factory DelegationTargetMatch.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class DelegationPeer {
  const DelegationPeer({required this.peerId, required this.deviceId, required this.name, required this.state, this.error});

  factory DelegationPeer.fromJson(Object? json) {
    final o = JsonObject(json);
    return DelegationPeer(
      peerId: o.required('peerId', asString),
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
      state: o.required('state', DelegationPeerState.fromJson),
      error: o.optional('error', asString),
    );
  }

  final String peerId;
  final String deviceId;
  final String name;
  final DelegationPeerState state;
  final String? error;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
    'deviceId': deviceId,
    'name': name,
    'state': state.value,
    'error': ?error,
  };
}

enum DelegationPeerState {
  disabled('disabled'),
  connecting('connecting'),
  online('online'),
  offline('offline'),
  error('error');

  const DelegationPeerState(this.value);
  factory DelegationPeerState.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class RemoteProjects implements CommandResult {
  const RemoteProjects({required this.computers});

  factory RemoteProjects.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteProjects');
    return RemoteProjects(
      computers: o.required('computers', listOf(RemoteComputer.fromJson)),
    );
  }

  final List<RemoteComputer> computers;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteProjects',
    'computers': [for (final e in computers) e.toJson()],
  };
}

final class RemoteComputer {
  const RemoteComputer({required this.peerId, required this.name, required this.state, this.error, required this.projects});

  factory RemoteComputer.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteComputer(
      peerId: o.required('peerId', asString),
      name: o.required('name', asString),
      state: o.required('state', RemoteComputerState.fromJson),
      error: o.optional('error', asString),
      projects: o.required('projects', listOf(RemoteComputerProjectsItem.fromJson)),
    );
  }

  final String peerId;
  final String name;
  final RemoteComputerState state;
  final String? error;
  final List<RemoteComputerProjectsItem> projects;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
    'name': name,
    'state': state.value,
    'error': ?error,
    'projects': [for (final e in projects) e.toJson()],
  };
}

enum RemoteComputerState {
  disabled('disabled'),
  connecting('connecting'),
  online('online'),
  offline('offline'),
  error('error');

  const RemoteComputerState(this.value);
  factory RemoteComputerState.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class RemoteComputerProjectsItem {
  const RemoteComputerProjectsItem({required this.id, required this.name, this.unavailable});

  factory RemoteComputerProjectsItem.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteComputerProjectsItem(
      id: o.required('id', asString),
      name: o.required('name', asString),
      unavailable: o.optional('unavailable', RemoteComputerProjectsItemUnavailable.fromJson),
    );
  }

  final String id;
  final String name;
  /// 已选项目当前不能使用的原因。
  final RemoteComputerProjectsItemUnavailable? unavailable;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    if (unavailable case final v?) 'unavailable': v.value,
  };
}

/// 已选项目当前不能使用的原因。
enum RemoteComputerProjectsItemUnavailable {
  offline('offline'),
  removed('removed'),
  revoked('revoked'),
  unsupported('unsupported');

  const RemoteComputerProjectsItemUnavailable(this.value);
  factory RemoteComputerProjectsItemUnavailable.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PeerGroups implements CommandResult {
  const PeerGroups({required this.projects, required this.sessions, this.repositories});

  factory PeerGroups.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerGroups');
    return PeerGroups(
      projects: o.required('projects', listOf(GroupedProject.fromJson)),
      sessions: o.required('sessions', listOf(GroupedProject.fromJson)),
      repositories: o.optional('repositories', listOf(RepositoryProjects.fromJson)),
    );
  }

  /// 各项目所属的项目分组，没有分组的不列。
  final List<GroupedProject> projects;
  /// 未归档的会话所属的对话分组，每个项目和分组的组合只列一次。
  final List<GroupedProject> sessions;
  /// 同一仓库各工作树内，相对目录相同的项目算一个，只登记一个的不列。
  final List<RepositoryProjects>? repositories;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerGroups',
    'projects': [for (final e in projects) e.toJson()],
    'sessions': [for (final e in sessions) e.toJson()],
    if (repositories case final v?) 'repositories': [for (final e in v) e.toJson()],
  };
}

final class GroupedProject {
  const GroupedProject({required this.projectId, required this.group});

  factory GroupedProject.fromJson(Object? json) {
    final o = JsonObject(json);
    return GroupedProject(
      projectId: o.required('projectId', asString),
      group: o.required('group', SavedGroup.fromJson),
    );
  }

  final String projectId;
  final SavedGroup group;

  Map<String, Object?> toJson() => {
    'projectId': projectId,
    'group': group.toJson(),
  };
}

final class RepositoryProjects {
  const RepositoryProjects({required this.projectIds});

  factory RepositoryProjects.fromJson(Object? json) {
    final o = JsonObject(json);
    return RepositoryProjects(
      projectIds: o.required('projectIds', listOf(asString)),
    );
  }

  final List<String> projectIds;

  Map<String, Object?> toJson() => {
    'projectIds': projectIds,
  };
}

final class PeerBinding implements CommandResult {
  const PeerBinding({required this.peerId, required this.pairedClientId});

  factory PeerBinding.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerBinding');
    return PeerBinding(
      peerId: o.required('peerId', asString),
      pairedClientId: o.required('pairedClientId', asString),
    );
  }

  final String peerId;
  final String pairedClientId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerBinding',
    'peerId': peerId,
    'pairedClientId': pairedClientId,
  };
}

final class ResolvedTarget implements CommandResult {
  const ResolvedTarget({required this.targets, this.base});

  factory ResolvedTarget.fromJson(Object? json) {
    final o = JsonObject(json, 'ResolvedTarget');
    return ResolvedTarget(
      targets: o.required('targets', listOf(DelegationTarget.fromJson)),
      base: o.optional('base', DelegationBase.fromJson),
    );
  }

  final List<DelegationTarget> targets;
  final DelegationBase? base;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResolvedTarget',
    'targets': [for (final e in targets) e.toJson()],
    if (base case final v?) 'base': v.toJson(),
  };
}

final class RemoteDelegationStatus implements CommandResult {
  const RemoteDelegationStatus({required this.key, required this.changeSeq, required this.delegation, this.reason});

  factory RemoteDelegationStatus.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteDelegationStatus');
    return RemoteDelegationStatus(
      key: o.required('key', RemoteDelegationKey.fromJson),
      changeSeq: o.required('changeSeq', asInt),
      delegation: o.required('delegation', Delegation.fromJson),
      reason: o.optional('reason', asString),
    );
  }

  final RemoteDelegationKey key;
  final int changeSeq;
  final Delegation delegation;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteDelegationStatus',
    'key': key.toJson(),
    'changeSeq': changeSeq,
    'delegation': delegation.toJson(),
    'reason': ?reason,
  };
}

final class RemoteDelegationSubtree implements CommandResult {
  const RemoteDelegationSubtree({required this.key, required this.anchor, required this.delegations});

  factory RemoteDelegationSubtree.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteDelegationSubtree');
    return RemoteDelegationSubtree(
      key: o.required('key', RemoteDelegationKey.fromJson),
      anchor: o.required('anchor', Delegation.fromJson),
      delegations: o.required('delegations', listOf(Delegation.fromJson)),
    );
  }

  final RemoteDelegationKey key;
  final Delegation anchor;
  final List<Delegation> delegations;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteDelegationSubtree',
    'key': key.toJson(),
    'anchor': anchor.toJson(),
    'delegations': [for (final e in delegations) e.toJson()],
  };
}

final class RemoteExecution implements CommandResult {
  const RemoteExecution({required this.peerId, required this.runtimeId, required this.enabled});

  factory RemoteExecution.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteExecution');
    return RemoteExecution(
      peerId: o.required('peerId', asString),
      runtimeId: o.required('runtimeId', asString),
      enabled: o.required('enabled', asBool),
    );
  }

  final String peerId;
  final String runtimeId;
  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteExecution',
    'peerId': peerId,
    'runtimeId': runtimeId,
    'enabled': enabled,
  };
}

final class RemoteRuntimes implements CommandResult {
  const RemoteRuntimes({required this.runtimes});

  factory RemoteRuntimes.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteRuntimes');
    return RemoteRuntimes(
      runtimes: o.required('runtimes', listOf(RemoteRuntime.fromJson)),
    );
  }

  final List<RemoteRuntime> runtimes;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteRuntimes',
    'runtimes': [for (final e in runtimes) e.toJson()],
  };
}

final class RemoteRuntime {
  const RemoteRuntime({required this.peerId, required this.name, required this.runtime, this.remoteExecution, this.remoteExecutionEnabled, required this.access});

  factory RemoteRuntime.fromJson(Object? json) {
    final o = JsonObject(json);
    return RemoteRuntime(
      peerId: o.required('peerId', asString),
      name: o.required('name', asString),
      runtime: o.required('runtime', Runtime.fromJson),
      remoteExecution: o.optional('remoteExecution', asBool),
      remoteExecutionEnabled: o.optional('remoteExecutionEnabled', asBool),
      access: o.required('access', PeerAccess.fromJson),
    );
  }

  final String peerId;
  /// 这台电脑的名称。
  final String name;
  final Runtime runtime;
  final bool? remoteExecution;
  final bool? remoteExecutionEnabled;
  final PeerAccess access;

  Map<String, Object?> toJson() => {
    'peerId': peerId,
    'name': name,
    'runtime': runtime.toJson(),
    'remoteExecution': ?remoteExecution,
    'remoteExecutionEnabled': ?remoteExecutionEnabled,
    'access': access.value,
  };
}

final class RemoteRun implements CommandResult {
  const RemoteRun({required this.runId, required this.nativeSessionId, required this.permissionMode, this.stoppableBackground});

  factory RemoteRun.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteRun');
    return RemoteRun(
      runId: o.required('runId', asString),
      nativeSessionId: o.required('nativeSessionId', asString),
      permissionMode: o.required('permissionMode', DelegationPermissionMode.fromJson),
      stoppableBackground: o.optional('stoppableBackground', asBool),
    );
  }

  final String runId;
  final String nativeSessionId;
  final DelegationPermissionMode permissionMode;
  /// 归档时关闭 Run 能一并停止后台命令和子会话。
  final bool? stoppableBackground;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteRun',
    'runId': runId,
    'nativeSessionId': nativeSessionId,
    'permissionMode': permissionMode.value,
    'stoppableBackground': ?stoppableBackground,
  };
}

final class PluginPreview implements CommandResult {
  const PluginPreview({required this.manifest, required this.digest, required this.estimatedTokens});

  factory PluginPreview.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginPreview');
    return PluginPreview(
      manifest: o.required('manifest', PluginManifest.fromJson),
      digest: o.required('digest', asString),
      estimatedTokens: o.required('estimatedTokens', asInt),
    );
  }

  final PluginManifest manifest;
  final String digest;
  final int estimatedTokens;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginPreview',
    'manifest': manifest.toJson(),
    'digest': digest,
    'estimatedTokens': estimatedTokens,
  };
}

final class PluginManifest {
  const PluginManifest({required this.id, required this.name, this.description, required this.version, required this.api, required this.entry, this.activation, this.restart, required this.contributes});

  factory PluginManifest.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginManifest(
      id: o.required('id', asString),
      name: o.required('name', asJson),
      description: o.optional<Object?>('description', asJson),
      version: o.required('version', asString),
      api: o.required('api', asNum),
      entry: o.required('entry', asString),
      activation: o.optional('activation', PluginManifestActivation.fromJson),
      restart: o.optional('restart', PluginManifestRestart.fromJson),
      contributes: o.required('contributes', PluginContributions.fromJson),
    );
  }

  final String id;
  final Object? name;
  final Object? description;
  final String version;
  final num api;
  final String entry;
  final PluginManifestActivation? activation;
  final PluginManifestRestart? restart;
  final PluginContributions contributes;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'description': ?description,
    'version': version,
    'api': api,
    'entry': entry,
    if (activation case final v?) 'activation': v.value,
    if (restart case final v?) 'restart': v.toJson(),
    'contributes': contributes.toJson(),
  };
}

enum PluginManifestActivation {
  onDemand('onDemand');

  const PluginManifestActivation(this.value);
  factory PluginManifestActivation.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginManifestRestart {
  const PluginManifestRestart({required this.max, required this.windowSec});

  factory PluginManifestRestart.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginManifestRestart(
      max: o.required('max', asInt),
      windowSec: o.required('windowSec', asInt),
    );
  }

  final int max;
  final int windowSec;

  Map<String, Object?> toJson() => {
    'max': max,
    'windowSec': windowSec,
  };
}

final class PluginContributions {
  const PluginContributions({this.turnHooks, this.coordinator, this.sessionMessages, this.contextRefresh, this.usageHistory, this.session, this.commands, this.actions, this.panels, this.cards, this.pages, this.openers});

  factory PluginContributions.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginContributions(
      turnHooks: o.optional('turnHooks', listOf(PluginContributionsTurnHooksItem.fromJson)),
      coordinator: o.optional('coordinator', asBool),
      sessionMessages: o.optional('sessionMessages', asBool),
      contextRefresh: o.optional('contextRefresh', asBool),
      usageHistory: o.optional('usageHistory', asBool),
      session: o.optional('session', PluginContributionsSession.fromJson),
      commands: o.optional('commands', listOf(PluginCommand.fromJson)),
      actions: o.optional('actions', listOf(PluginAction.fromJson)),
      panels: o.optional('panels', listOf(PluginPanel.fromJson)),
      cards: o.optional('cards', listOf(PluginCard.fromJson)),
      pages: o.optional('pages', listOf(PluginPage.fromJson)),
      openers: o.optional('openers', listOf(PluginOpener.fromJson)),
    );
  }

  final List<PluginContributionsTurnHooksItem>? turnHooks;
  final bool? coordinator;
  final bool? sessionMessages;
  final bool? contextRefresh;
  /// 可以用 host.request 查询本机全部会话的模型请求记录和汇总，不含对话内容。
  final bool? usageHistory;
  final PluginContributionsSession? session;
  final List<PluginCommand>? commands;
  final List<PluginAction>? actions;
  final List<PluginPanel>? panels;
  final List<PluginCard>? cards;
  final List<PluginPage>? pages;
  final List<PluginOpener>? openers;

  Map<String, Object?> toJson() => {
    if (turnHooks case final v?) 'turnHooks': [for (final e in v) e.value],
    'coordinator': ?coordinator,
    'sessionMessages': ?sessionMessages,
    'contextRefresh': ?contextRefresh,
    'usageHistory': ?usageHistory,
    if (session case final v?) 'session': v.toJson(),
    if (commands case final v?) 'commands': [for (final e in v) e.toJson()],
    if (actions case final v?) 'actions': [for (final e in v) e.toJson()],
    if (panels case final v?) 'panels': [for (final e in v) e.toJson()],
    if (cards case final v?) 'cards': [for (final e in v) e.toJson()],
    if (pages case final v?) 'pages': [for (final e in v) e.toJson()],
    if (openers case final v?) 'openers': [for (final e in v) e.toJson()],
  };
}

enum PluginContributionsTurnHooksItem {
  starting('starting'),
  ending('ending');

  const PluginContributionsTurnHooksItem(this.value);
  factory PluginContributionsTurnHooksItem.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginContributionsSession {
  const PluginContributionsSession({this.instructions, this.tools});

  factory PluginContributionsSession.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginContributionsSession(
      instructions: o.optional('instructions', asString),
      tools: o.optional('tools', listOf(PluginTool.fromJson)),
    );
  }

  final String? instructions;
  final List<PluginTool>? tools;

  Map<String, Object?> toJson() => {
    'instructions': ?instructions,
    if (tools case final v?) 'tools': [for (final e in v) e.toJson()],
  };
}

final class PluginCommand {
  const PluginCommand({required this.name, required this.description, this.argumentHint, required this.prompt});

  factory PluginCommand.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginCommand(
      name: o.required('name', asString),
      description: o.required('description', asString),
      argumentHint: o.optional('argumentHint', asString),
      prompt: o.required('prompt', asString),
    );
  }

  final String name;
  final String description;
  final String? argumentHint;
  final String prompt;

  Map<String, Object?> toJson() => {
    'name': name,
    'description': description,
    'argumentHint': ?argumentHint,
    'prompt': prompt,
  };
}

final class PluginAction {
  const PluginAction({required this.id, required this.title, this.confirm, this.item, required this.fields});

  factory PluginAction.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginAction(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      confirm: o.optional<Object?>('confirm', asJson),
      item: o.optional('item', asBool),
      fields: o.required('fields', listOf(PluginActionField.fromJson)),
    );
  }

  final String id;
  final Object? title;
  /// 执行前先问用户的话，用于删除等不能撤销的动作。
  final Object? confirm;
  final bool? item;
  final List<PluginActionField> fields;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'confirm': ?confirm,
    'item': ?item,
    'fields': [for (final e in fields) e.toJson()],
  };
}

final class PluginActionField {
  const PluginActionField({required this.id, required this.title, required this.type, this.options, this.source});

  factory PluginActionField.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginActionField(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      type: o.required('type', PluginActionFieldType.fromJson),
      options: o.optional('options', listOf(asString)),
      source: o.optional('source', PluginActionFieldSource.fromJson),
    );
  }

  final String id;
  final Object? title;
  final PluginActionFieldType type;
  final List<String>? options;
  final PluginActionFieldSource? source;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'type': type.value,
    'options': ?options,
    if (source case final v?) 'source': v.value,
  };
}

enum PluginActionFieldType {
  text('text'),
  boolean('boolean'),
  enum_('enum'),
  selector('selector');

  const PluginActionFieldType(this.value);
  factory PluginActionFieldType.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum PluginActionFieldSource {
  session('session'),
  project('project'),
  peer('peer');

  const PluginActionFieldSource(this.value);
  factory PluginActionFieldSource.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginPanel {
  const PluginPanel({required this.id, required this.title, required this.icon, required this.kind, this.entry, this.multiple, this.requires});

  factory PluginPanel.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginPanel(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      icon: o.required('icon', PluginIcon.fromJson),
      kind: o.required('kind', PluginPanelKind.fromJson),
      entry: o.optional('entry', asString),
      multiple: o.optional('multiple', asBool),
      requires: o.optional('requires', PluginPanelRequires.fromJson),
    );
  }

  final String id;
  final Object? title;
  final PluginIcon icon;
  final PluginPanelKind kind;
  final String? entry;
  final bool? multiple;
  final PluginPanelRequires? requires;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'icon': icon.value,
    'kind': kind.value,
    'entry': ?entry,
    'multiple': ?multiple,
    if (requires case final v?) 'requires': v.value,
  };
}

enum PluginIcon {
  activity('activity'),
  alert('alert'),
  book('book'),
  bot('bot'),
  box('box'),
  bug('bug'),
  calendar('calendar'),
  chart('chart'),
  chat('chat'),
  check('check'),
  clock('clock'),
  cloud('cloud'),
  code('code'),
  database('database'),
  diff('diff'),
  download('download'),
  eye('eye'),
  file('file'),
  folder('folder'),
  gauge('gauge'),
  gitBranch('git-branch'),
  gitCommit('git-commit'),
  globe('globe'),
  history('history'),
  image('image'),
  inbox('inbox'),
  key('key'),
  layers('layers'),
  link('link'),
  list('list'),
  monitor('monitor'),
  network('network'),
  package('package'),
  play('play'),
  search('search'),
  server('server'),
  settings('settings'),
  shield('shield'),
  sparkles('sparkles'),
  table('table'),
  tag('tag'),
  terminal('terminal'),
  tool('tool'),
  trash('trash'),
  user('user'),
  waypoints('waypoints');

  const PluginIcon(this.value);
  factory PluginIcon.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum PluginPanelKind {
  native('native'),
  web('web');

  const PluginPanelKind(this.value);
  factory PluginPanelKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

enum PluginPanelRequires {
  project('project'),
  session('session');

  const PluginPanelRequires(this.value);
  factory PluginPanelRequires.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginCard {
  const PluginCard({required this.id, required this.title, required this.icon});

  factory PluginCard.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginCard(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      icon: o.required('icon', PluginIcon.fromJson),
    );
  }

  final String id;
  final Object? title;
  final PluginIcon icon;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'icon': icon.value,
  };
}

final class PluginPage {
  const PluginPage({required this.id, required this.title, required this.icon, required this.kind, this.entry});

  factory PluginPage.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginPage(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      icon: o.required('icon', PluginIcon.fromJson),
      kind: o.required('kind', PluginPageKind.fromJson),
      entry: o.optional('entry', asString),
    );
  }

  final String id;
  final Object? title;
  final PluginIcon icon;
  final PluginPageKind kind;
  final String? entry;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'icon': icon.value,
    'kind': kind.value,
    'entry': ?entry,
  };
}

enum PluginPageKind {
  native('native'),
  web('web');

  const PluginPageKind(this.value);
  factory PluginPageKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginOpener {
  const PluginOpener({required this.accepts, required this.panel});

  factory PluginOpener.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginOpener(
      accepts: o.required('accepts', listOf(PluginOpenerAcceptsItem.fromJson)),
      panel: o.required('panel', asString),
    );
  }

  final List<PluginOpenerAcceptsItem> accepts;
  final String panel;

  Map<String, Object?> toJson() => {
    'accepts': [for (final e in accepts) e.value],
    'panel': panel,
  };
}

enum PluginOpenerAcceptsItem {
  file('file'),
  diff('diff'),
  url('url');

  const PluginOpenerAcceptsItem(this.value);
  factory PluginOpenerAcceptsItem.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginInfo implements CommandResult {
  const PluginInfo({this.builtin, this.autoBind, required this.manifest, required this.enabled, required this.status, this.estimatedTokens, this.error});

  factory PluginInfo.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginInfo');
    return PluginInfo(
      builtin: o.optional('builtin', asBool),
      autoBind: o.optional('autoBind', asBool),
      manifest: o.required('manifest', PluginManifest.fromJson),
      enabled: o.required('enabled', asBool),
      status: o.required('status', PluginInfoStatus.fromJson),
      estimatedTokens: o.optional('estimatedTokens', asInt),
      error: o.optional('error', asString),
    );
  }

  final bool? builtin;
  final bool? autoBind;
  final PluginManifest manifest;
  final bool enabled;
  final PluginInfoStatus status;
  final int? estimatedTokens;
  final String? error;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginInfo',
    'builtin': ?builtin,
    'autoBind': ?autoBind,
    'manifest': manifest.toJson(),
    'enabled': enabled,
    'status': status.value,
    'estimatedTokens': ?estimatedTokens,
    'error': ?error,
  };
}

enum PluginInfoStatus {
  disabled('disabled'),
  idle('idle'),
  starting('starting'),
  running('running'),
  failed('failed');

  const PluginInfoStatus(this.value);
  factory PluginInfoStatus.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class PluginList implements CommandResult {
  const PluginList({required this.plugins});

  factory PluginList.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginList');
    return PluginList(
      plugins: o.required('plugins', listOf(PluginInfo.fromJson)),
    );
  }

  final List<PluginInfo> plugins;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginList',
    'plugins': [for (final e in plugins) e.toJson()],
  };
}

final class PluginView implements CommandResult {
  const PluginView({required this.pluginId, required this.viewId, required this.content});

  factory PluginView.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginView');
    return PluginView(
      pluginId: o.required('pluginId', asString),
      viewId: o.required('viewId', asString),
      content: o.required('content', PluginViewContent.fromJson),
    );
  }

  final String pluginId;
  final String viewId;
  final PluginViewContent content;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginView',
    'pluginId': pluginId,
    'viewId': viewId,
    'content': content.toJson(),
  };
}

sealed class PluginViewContent {
  factory PluginViewContent.fromJson(Object? json) => switch (tagOf(json)) {
    'list' => PluginListView.fromJson(json),
    'detail' => PluginDetailView.fromJson(json),
    'form' => PluginFormView.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class PluginListView implements PluginViewContent {
  const PluginListView({required this.items, this.groups, this.badge, this.empty, this.actions});

  factory PluginListView.fromJson(Object? json) {
    final o = JsonObject(json, 'list');
    return PluginListView(
      items: o.required('items', listOf(PluginViewItem.fromJson)),
      groups: o.optional('groups', listOf(PluginViewGroup.fromJson)),
      badge: o.optional('badge', asString),
      empty: o.optional<Object?>('empty', asJson),
      actions: o.optional('actions', listOf(asString)),
    );
  }

  final List<PluginViewItem> items;
  final List<PluginViewGroup>? groups;
  final String? badge;
  final Object? empty;
  final List<String>? actions;

  @override
  Map<String, Object?> toJson() => {
    'type': 'list',
    'items': [for (final e in items) e.toJson()],
    if (groups case final v?) 'groups': [for (final e in v) e.toJson()],
    'badge': ?badge,
    'empty': ?empty,
    'actions': ?actions,
  };
}

final class PluginViewItem {
  const PluginViewItem({required this.id, required this.title, this.detail, this.icon, this.tone, this.group, this.status, this.place, this.updatedAt, this.link, this.actions});

  factory PluginViewItem.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginViewItem(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      detail: o.optional<Object?>('detail', asJson),
      icon: o.optional('icon', PluginIcon.fromJson),
      tone: o.optional('tone', PluginViewItemTone.fromJson),
      group: o.optional('group', asString),
      status: o.optional<Object?>('status', asJson),
      place: o.optional('place', PluginItemPlace.fromJson),
      updatedAt: o.optional('updatedAt', asInt),
      link: o.optional('link', PluginLink.fromJson),
      actions: o.optional('actions', listOf(asString)),
    );
  }

  final String id;
  final Object? title;
  final Object? detail;
  final PluginIcon? icon;
  final PluginViewItemTone? tone;
  final String? group;
  final Object? status;
  final PluginItemPlace? place;
  final int? updatedAt;
  final PluginLink? link;
  final List<String>? actions;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'detail': ?detail,
    if (icon case final v?) 'icon': v.value,
    if (tone case final v?) 'tone': v.value,
    'group': ?group,
    'status': ?status,
    if (place case final v?) 'place': v.toJson(),
    'updatedAt': ?updatedAt,
    if (link case final v?) 'link': v.toJson(),
    'actions': ?actions,
  };
}

enum PluginViewItemTone {
  waiting('waiting'),
  running('running'),
  success('success'),
  error('error');

  const PluginViewItemTone(this.value);
  factory PluginViewItemTone.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 一项工作在哪里进行，客户端换成电脑、项目和 Agent 的名称。省略 peerId 表示提供视图的电脑。
final class PluginItemPlace {
  const PluginItemPlace({this.peerId, this.sessionId, this.projectId, this.runtimeId});

  factory PluginItemPlace.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginItemPlace(
      peerId: o.optional('peerId', asString),
      sessionId: o.optional('sessionId', asString),
      projectId: o.optional('projectId', asString),
      runtimeId: o.optional('runtimeId', asString),
    );
  }

  final String? peerId;
  final String? sessionId;
  final String? projectId;
  final String? runtimeId;

  Map<String, Object?> toJson() => {
    'peerId': ?peerId,
    'sessionId': ?sessionId,
    'projectId': ?projectId,
    'runtimeId': ?runtimeId,
  };
}

sealed class PluginLink {
  factory PluginLink.fromJson(Object? json) => switch (tagOf(json)) {
    'session' => PluginSessionLink.fromJson(json),
    'file' => PluginFileLink.fromJson(json),
    'artifactFile' => PluginArtifactFileLink.fromJson(json),
    'diff' => PluginDiffLink.fromJson(json),
    'url' => PluginUrlLink.fromJson(json),
    'request' => PluginRequestLink.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class PluginSessionLink implements PluginLink {
  const PluginSessionLink({this.itemId, required this.sessionId, this.peerId});

  factory PluginSessionLink.fromJson(Object? json) {
    final o = JsonObject(json, 'session');
    return PluginSessionLink(
      itemId: o.optional('itemId', asString),
      sessionId: o.required('sessionId', asString),
      peerId: o.optional('peerId', asString),
    );
  }

  final String? itemId;
  final String sessionId;
  final String? peerId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'session',
    'itemId': ?itemId,
    'sessionId': sessionId,
    'peerId': ?peerId,
  };
}

final class PluginFileLink implements PluginLink {
  const PluginFileLink({required this.path, this.line});

  factory PluginFileLink.fromJson(Object? json) {
    final o = JsonObject(json, 'file');
    return PluginFileLink(
      path: o.required('path', asString),
      line: o.optional('line', asInt),
    );
  }

  final String path;
  final int? line;

  @override
  Map<String, Object?> toJson() => {
    'type': 'file',
    'path': path,
    'line': ?line,
  };
}

final class PluginArtifactFileLink implements PluginLink {
  const PluginArtifactFileLink({required this.path, this.projectId});

  factory PluginArtifactFileLink.fromJson(Object? json) {
    final o = JsonObject(json, 'artifactFile');
    return PluginArtifactFileLink(
      path: o.required('path', asString),
      projectId: o.optional('projectId', asString),
    );
  }

  final String path;
  final String? projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'artifactFile',
    'path': path,
    'projectId': ?projectId,
  };
}

final class PluginDiffLink implements PluginLink {
  const PluginDiffLink({required this.path});

  factory PluginDiffLink.fromJson(Object? json) {
    final o = JsonObject(json, 'diff');
    return PluginDiffLink(
      path: o.required('path', asString),
    );
  }

  final String path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'diff',
    'path': path,
  };
}

final class PluginUrlLink implements PluginLink {
  const PluginUrlLink({required this.url});

  factory PluginUrlLink.fromJson(Object? json) {
    final o = JsonObject(json, 'url');
    return PluginUrlLink(
      url: o.required('url', asString),
    );
  }

  final String url;

  @override
  Map<String, Object?> toJson() => {
    'type': 'url',
    'url': url,
  };
}

/// 定位 ListUsageRequests 返回的记录。sessionId 和 runId 取自 UsageRecord，at 取自该记录的 request.at。
final class PluginRequestLink implements PluginLink {
  const PluginRequestLink({required this.sessionId, required this.runId, required this.at});

  factory PluginRequestLink.fromJson(Object? json) {
    final o = JsonObject(json, 'request');
    return PluginRequestLink(
      sessionId: o.required('sessionId', asString),
      runId: o.required('runId', asString),
      at: o.required('at', asInt),
    );
  }

  final String sessionId;
  final String runId;
  final int at;

  @override
  Map<String, Object?> toJson() => {
    'type': 'request',
    'sessionId': sessionId,
    'runId': runId,
    'at': at,
  };
}

final class PluginViewGroup {
  const PluginViewGroup({required this.id, required this.title, this.empty, this.collapsed});

  factory PluginViewGroup.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginViewGroup(
      id: o.required('id', asString),
      title: o.required('title', asJson),
      empty: o.optional<Object?>('empty', asJson),
      collapsed: o.optional('collapsed', asBool),
    );
  }

  final String id;
  final Object? title;
  final Object? empty;
  final bool? collapsed;

  Map<String, Object?> toJson() => {
    'id': id,
    'title': title,
    'empty': ?empty,
    'collapsed': ?collapsed,
  };
}

final class PluginDetailView implements PluginViewContent {
  const PluginDetailView({this.text, required this.fields, this.actions});

  factory PluginDetailView.fromJson(Object? json) {
    final o = JsonObject(json, 'detail');
    return PluginDetailView(
      text: o.optional<Object?>('text', asJson),
      fields: o.required('fields', listOf(PluginViewField.fromJson)),
      actions: o.optional('actions', listOf(asString)),
    );
  }

  final Object? text;
  final List<PluginViewField> fields;
  final List<String>? actions;

  @override
  Map<String, Object?> toJson() => {
    'type': 'detail',
    'text': ?text,
    'fields': [for (final e in fields) e.toJson()],
    'actions': ?actions,
  };
}

final class PluginViewField {
  const PluginViewField({required this.label, required this.value, this.link});

  factory PluginViewField.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginViewField(
      label: o.required('label', asJson),
      value: o.required('value', asJson),
      link: o.optional('link', PluginLink.fromJson),
    );
  }

  final Object? label;
  final Object? value;
  final PluginLink? link;

  Map<String, Object?> toJson() => {
    'label': label,
    'value': value,
    if (link case final v?) 'link': v.toJson(),
  };
}

final class PluginFormView implements PluginViewContent {
  const PluginFormView({this.text, required this.actionId, this.values});

  factory PluginFormView.fromJson(Object? json) {
    final o = JsonObject(json, 'form');
    return PluginFormView(
      text: o.optional<Object?>('text', asJson),
      actionId: o.required('actionId', asString),
      values: o.optional('values', mapOf(asJson)),
    );
  }

  final Object? text;
  final String actionId;
  final Map<String, Object?>? values;

  @override
  Map<String, Object?> toJson() => {
    'type': 'form',
    'text': ?text,
    'actionId': actionId,
    'values': ?values,
  };
}

final class PluginAsset implements CommandResult {
  const PluginAsset({required this.path, required this.offset, required this.size, required this.data});

  factory PluginAsset.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginAsset');
    return PluginAsset(
      path: o.required('path', asString),
      offset: o.required('offset', asInt),
      size: o.required('size', asInt),
      data: o.required('data', asString),
    );
  }

  final String path;
  final int offset;
  final int size;
  final String data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginAsset',
    'path': path,
    'offset': offset,
    'size': size,
    'data': data,
  };
}

final class PluginPanelOpened implements CommandResult {
  const PluginPanelOpened({required this.streamId, required this.context});

  factory PluginPanelOpened.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginPanelOpened');
    return PluginPanelOpened(
      streamId: o.required('streamId', asString),
      context: o.required('context', PluginContext.fromJson),
    );
  }

  final String streamId;
  final PluginContext context;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginPanelOpened',
    'streamId': streamId,
    'context': context.toJson(),
  };
}

/// 由宿主根据任务或项目填写。cwd 是任务实际使用的目录，委派任务可能是独立 worktree。
final class PluginContext {
  const PluginContext({this.sessionId, this.projectId, this.projectRoot, this.cwd, this.locale, this.computer});

  factory PluginContext.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginContext(
      sessionId: o.optional('sessionId', asString),
      projectId: o.optional('projectId', asString),
      projectRoot: o.optional('projectRoot', asString),
      cwd: o.optional('cwd', asString),
      locale: o.optional('locale', PluginContextLocale.fromJson),
      computer: o.optional('computer', PluginContextComputer.fromJson),
    );
  }

  final String? sessionId;
  final String? projectId;
  final String? projectRoot;
  final String? cwd;
  final PluginContextLocale? locale;
  /// 插件所在的电脑。local 表示发起请求的客户端就在这台电脑上，已配对的客户端为 false。
  final PluginContextComputer? computer;

  Map<String, Object?> toJson() => {
    'sessionId': ?sessionId,
    'projectId': ?projectId,
    'projectRoot': ?projectRoot,
    'cwd': ?cwd,
    if (locale case final v?) 'locale': v.value,
    if (computer case final v?) 'computer': v.toJson(),
  };
}

enum PluginContextLocale {
  zh('zh'),
  en('en');

  const PluginContextLocale(this.value);
  factory PluginContextLocale.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 插件所在的电脑。local 表示发起请求的客户端就在这台电脑上，已配对的客户端为 false。
final class PluginContextComputer {
  const PluginContextComputer({required this.name, required this.local});

  factory PluginContextComputer.fromJson(Object? json) {
    final o = JsonObject(json);
    return PluginContextComputer(
      name: o.required('name', asString),
      local: o.required('local', asBool),
    );
  }

  final String name;
  final bool local;

  Map<String, Object?> toJson() => {
    'name': name,
    'local': local,
  };
}

final class PluginActionResult implements CommandResult {
  const PluginActionResult({required this.text});

  factory PluginActionResult.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginActionResult');
    return PluginActionResult(
      text: o.required('text', asString),
    );
  }

  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginActionResult',
    'text': text,
  };
}

final class PluginToolResult implements CommandResult {
  const PluginToolResult({required this.text});

  factory PluginToolResult.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginToolResult');
    return PluginToolResult(
      text: o.required('text', asString),
    );
  }

  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginToolResult',
    'text': text,
  };
}

final class Error implements Message {
  const Error({required this.requestId, required this.error});

  factory Error.fromJson(Object? json) {
    final o = JsonObject(json, 'Error');
    return Error(
      requestId: o.required('requestId', asString),
      error: o.required('error', ProtocolError.fromJson),
    );
  }

  final String requestId;
  final ProtocolError error;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Error',
    'requestId': requestId,
    'error': error.toJson(),
  };
}

sealed class ProtocolError {
  factory ProtocolError.fromJson(Object? json) => switch (tagOf(json)) {
    'UnsupportedCapability' => UnsupportedCapability.fromJson(json),
    'CommandError' => CommandError.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String? get message;
  Map<String, Object?> toJson();
}

final class UnsupportedCapability implements ProtocolError {
  const UnsupportedCapability({required this.runtimeId, required this.capability, this.permissionMode, this.message});

  factory UnsupportedCapability.fromJson(Object? json) {
    final o = JsonObject(json, 'UnsupportedCapability');
    return UnsupportedCapability(
      runtimeId: o.required('runtimeId', asString),
      capability: o.required('capability', Capability.fromJson),
      permissionMode: o.optional('permissionMode', PermissionMode.fromJson),
      message: o.optional('message', asString),
    );
  }

  final String runtimeId;
  final Capability capability;
  final PermissionMode? permissionMode;
  @override
  final String? message;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UnsupportedCapability',
    'runtimeId': runtimeId,
    'capability': capability.value,
    if (permissionMode case final v?) 'permissionMode': v.value,
    'message': ?message,
  };
}

enum Capability {
  resume('resume'),
  steer('steer'),
  sessionMcp('sessionMcp'),
  disableBuiltinTools('disableBuiltinTools'),
  nativeRemoteExec('nativeRemoteExec'),
  permissionRequest('permissionRequest'),
  subSessions('subSessions'),
  usageReport('usageReport'),
  quotaReport('quotaReport'),
  refreshQuota('refreshQuota'),
  checkCliUpdate('checkCliUpdate'),
  updateCli('updateCli'),
  reasoning('reasoning'),
  plan('plan'),
  planMode('planMode'),
  subagents('subagents'),
  fork('fork'),
  contextCompaction('contextCompaction'),
  imageInput('imageInput'),
  permissionModes('permissionModes');

  const Capability(this.value);
  factory Capability.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class Cancel implements Message {
  const Cancel({required this.requestId});

  factory Cancel.fromJson(Object? json) {
    final o = JsonObject(json, 'Cancel');
    return Cancel(
      requestId: o.required('requestId', asString),
    );
  }

  final String requestId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Cancel',
    'requestId': requestId,
  };
}

final class DeviceUpdated implements Message {
  const DeviceUpdated({required this.device});

  factory DeviceUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'DeviceUpdated');
    return DeviceUpdated(
      device: o.required('device', Device.fromJson),
    );
  }

  final Device device;

  @override
  Map<String, Object?> toJson() => {
    'type': 'DeviceUpdated',
    'device': device.toJson(),
  };
}

/// 搭档有变化，客户端整体替换这台电脑的列表。
final class PartnersUpdated implements Message {
  const PartnersUpdated({required this.partners});

  factory PartnersUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'PartnersUpdated');
    return PartnersUpdated(
      partners: o.required('partners', listOf(Partner.fromJson)),
    );
  }

  final List<Partner> partners;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PartnersUpdated',
    'partners': [for (final e in partners) e.toJson()],
  };
}

final class ArtifactUpdated implements Message {
  const ArtifactUpdated({required this.artifactId, this.artifact});

  factory ArtifactUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'ArtifactUpdated');
    return ArtifactUpdated(
      artifactId: o.required('artifactId', asString),
      artifact: o.optional('artifact', ArtifactSummary.fromJson),
    );
  }

  final String artifactId;
  final ArtifactSummary? artifact;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ArtifactUpdated',
    'artifactId': artifactId,
    if (artifact case final v?) 'artifact': v.toJson(),
  };
}

final class TodoUpdated implements Message {
  const TodoUpdated({required this.todoId, this.todo});

  factory TodoUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'TodoUpdated');
    return TodoUpdated(
      todoId: o.required('todoId', asString),
      todo: o.optional('todo', TodoSummary.fromJson),
    );
  }

  final String todoId;
  final TodoSummary? todo;

  @override
  Map<String, Object?> toJson() => {
    'type': 'TodoUpdated',
    'todoId': todoId,
    if (todo case final v?) 'todo': v.toJson(),
  };
}

final class NoteUpdated implements Message {
  const NoteUpdated({required this.noteId, this.note});

  factory NoteUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'NoteUpdated');
    return NoteUpdated(
      noteId: o.required('noteId', asString),
      note: o.optional('note', NoteSummary.fromJson),
    );
  }

  final String noteId;
  final NoteSummary? note;

  @override
  Map<String, Object?> toJson() => {
    'type': 'NoteUpdated',
    'noteId': noteId,
    if (note case final v?) 'note': v.toJson(),
  };
}

/// 主机当前的全部地址和 relay。客户端整体替换已保存的内容，两者都为空时不替换。
final class HostRoutes implements Message {
  const HostRoutes({required this.addresses, this.assist, this.tailscaleAddress, this.relay});

  factory HostRoutes.fromJson(Object? json) {
    final o = JsonObject(json, 'HostRoutes');
    return HostRoutes(
      addresses: o.required('addresses', listOf(asString)),
      assist: o.optional('assist', HostAssist.fromJson),
      tailscaleAddress: o.optional('tailscaleAddress', asString),
      relay: o.optional('relay', HostRelay.fromJson),
    );
  }

  final List<String> addresses;
  final HostAssist? assist;
  /// 已由电脑识别、属于 addresses 的 Tailscale 地址。仅供显示与单独测试，不能代替身份验证。
  final String? tailscaleAddress;
  final HostRelay? relay;

  @override
  Map<String, Object?> toJson() => {
    'type': 'HostRoutes',
    'addresses': addresses,
    if (assist case final v?) 'assist': v.toJson(),
    'tailscaleAddress': ?tailscaleAddress,
    if (relay case final v?) 'relay': v.toJson(),
  };
}

/// 此配对专用的官方直连信令路由。服务地址固定，不能用它建立数据中继或首次配对。
final class HostAssist {
  const HostAssist({required this.routeId, this.stunAddress});

  factory HostAssist.fromJson(Object? json) {
    final o = JsonObject(json);
    return HostAssist(
      routeId: o.required('routeId', asString),
      stunAddress: o.optional('stunAddress', asString),
    );
  }

  final String routeId;
  final String? stunAddress;

  Map<String, Object?> toJson() => {
    'routeId': routeId,
    'stunAddress': ?stunAddress,
  };
}

final class RuntimeUpdated implements Message {
  const RuntimeUpdated({required this.runtime});

  factory RuntimeUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'RuntimeUpdated');
    return RuntimeUpdated(
      runtime: o.required('runtime', Runtime.fromJson),
    );
  }

  final Runtime runtime;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RuntimeUpdated',
    'runtime': runtime.toJson(),
  };
}

final class ListChanged implements Message {
  const ListChanged({required this.list});

  factory ListChanged.fromJson(Object? json) {
    final o = JsonObject(json, 'ListChanged');
    return ListChanged(
      list: o.required('list', ListChangedList.fromJson),
    );
  }

  final ListChangedList list;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ListChanged',
    'list': list.value,
  };
}

enum ListChangedList {
  projects('projects'),
  sessions('sessions'),
  remoteRuntimes('remoteRuntimes');

  const ListChangedList(this.value);
  factory ListChangedList.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 会话已被永久删除，客户端应立即清理本地缓存并退出正打开的对应会话。仅向协商 sessionDeletion 的连接推送。
final class SessionsDeleted implements Message {
  const SessionsDeleted({required this.sessionIds});

  factory SessionsDeleted.fromJson(Object? json) {
    final o = JsonObject(json, 'SessionsDeleted');
    return SessionsDeleted(
      sessionIds: o.required('sessionIds', listOf(asString)),
    );
  }

  final List<String> sessionIds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SessionsDeleted',
    'sessionIds': sessionIds,
  };
}

final class ActivityUpdated implements Message {
  const ActivityUpdated({required this.activity, this.notices});

  factory ActivityUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'ActivityUpdated');
    return ActivityUpdated(
      activity: o.required('activity', ActivitySummary.fromJson),
      notices: o.optional('notices', listOf(ActivityNotice.fromJson)),
    );
  }

  final ActivitySummary activity;
  final List<ActivityNotice>? notices;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ActivityUpdated',
    'activity': activity.toJson(),
    if (notices case final v?) 'notices': [for (final e in v) e.toJson()],
  };
}

/// 本次连接中新到的待办或轮次结果。itemId 只在有新待办时给出。
final class ActivityNotice {
  const ActivityNotice({required this.seq, this.itemId});

  factory ActivityNotice.fromJson(Object? json) {
    final o = JsonObject(json);
    return ActivityNotice(
      seq: o.required('seq', asInt),
      itemId: o.optional('itemId', asString),
    );
  }

  final int seq;
  final String? itemId;

  Map<String, Object?> toJson() => {
    'seq': seq,
    'itemId': ?itemId,
  };
}

final class StreamData implements Message {
  const StreamData({required this.streamId, required this.event});

  factory StreamData.fromJson(Object? json) {
    final o = JsonObject(json, 'StreamData');
    return StreamData(
      streamId: o.required('streamId', asString),
      event: o.required('event', SessionEvent.fromJson),
    );
  }

  final String streamId;
  final SessionEvent event;

  @override
  Map<String, Object?> toJson() => {
    'type': 'StreamData',
    'streamId': streamId,
    'event': event.toJson(),
  };
}

sealed class SessionEvent {
  factory SessionEvent.fromJson(Object? json) => eventOf(json, () => switch (tagOf(json)) {
    'SessionCreated' => SessionCreated.fromJson(json),
    'SessionUpdated' => SessionUpdated.fromJson(json),
    'UnattendedChanged' => UnattendedChanged.fromJson(json),
    'RunStarted' => RunStarted.fromJson(json),
    'RunEnded' => RunEnded.fromJson(json),
    'TurnStarted' => TurnStarted.fromJson(json),
    'TurnEnded' => TurnEnded.fromJson(json),
    'ItemAdded' => ItemAdded.fromJson(json),
    'ItemUpdated' => ItemUpdated.fromJson(json),
    'ItemDelta' => ItemDelta.fromJson(json),
    'UsageUpdated' => UsageUpdated.fromJson(json),
    'SnapshotRequired' => SnapshotRequired.fromJson(json),
    'unknown-event' => UnknownEvent.fromJson(json),
    _ => throw const UnknownVariant(),
  });

  String get sessionId;
  int get seq;
  Map<String, Object?> toJson();
}

final class SessionCreated implements SessionEvent {
  const SessionCreated({required this.sessionId, required this.seq, required this.session});

  factory SessionCreated.fromJson(Object? json) {
    final o = JsonObject(json, 'SessionCreated');
    return SessionCreated(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      session: o.required('session', Session.fromJson),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final Session session;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SessionCreated',
    'sessionId': sessionId,
    'seq': seq,
    'session': session.toJson(),
  };
}

final class SessionUpdated implements SessionEvent {
  const SessionUpdated({required this.sessionId, required this.seq, required this.session});

  factory SessionUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'SessionUpdated');
    return SessionUpdated(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      session: o.required('session', Session.fromJson),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final Session session;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SessionUpdated',
    'sessionId': sessionId,
    'seq': seq,
    'session': session.toJson(),
  };
}

final class UnattendedChanged implements SessionEvent {
  const UnattendedChanged({required this.sessionId, required this.seq, required this.enabled});

  factory UnattendedChanged.fromJson(Object? json) {
    final o = JsonObject(json, 'UnattendedChanged');
    return UnattendedChanged(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      enabled: o.required('enabled', asBool),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final bool enabled;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UnattendedChanged',
    'sessionId': sessionId,
    'seq': seq,
    'enabled': enabled,
  };
}

final class RunStarted implements SessionEvent {
  const RunStarted({required this.sessionId, required this.seq, required this.run});

  factory RunStarted.fromJson(Object? json) {
    final o = JsonObject(json, 'RunStarted');
    return RunStarted(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      run: o.required('run', Run.fromJson),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final Run run;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RunStarted',
    'sessionId': sessionId,
    'seq': seq,
    'run': run.toJson(),
  };
}

final class RunEnded implements SessionEvent {
  const RunEnded({required this.sessionId, required this.seq, required this.runId, required this.status, this.reason});

  factory RunEnded.fromJson(Object? json) {
    final o = JsonObject(json, 'RunEnded');
    return RunEnded(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      runId: o.required('runId', asString),
      status: o.required('status', EndStatus.fromJson),
      reason: o.optional('reason', asString),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final String runId;
  final EndStatus status;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RunEnded',
    'sessionId': sessionId,
    'seq': seq,
    'runId': runId,
    'status': status.value,
    'reason': ?reason,
  };
}

final class TurnStarted implements SessionEvent {
  const TurnStarted({required this.sessionId, required this.seq, required this.turn});

  factory TurnStarted.fromJson(Object? json) {
    final o = JsonObject(json, 'TurnStarted');
    return TurnStarted(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      turn: o.required('turn', Turn.fromJson),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final Turn turn;

  @override
  Map<String, Object?> toJson() => {
    'type': 'TurnStarted',
    'sessionId': sessionId,
    'seq': seq,
    'turn': turn.toJson(),
  };
}

final class TurnEnded implements SessionEvent {
  const TurnEnded({required this.sessionId, required this.seq, required this.turnId, required this.status, this.error, this.reason, this.endedAt});

  factory TurnEnded.fromJson(Object? json) {
    final o = JsonObject(json, 'TurnEnded');
    return TurnEnded(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      turnId: o.required('turnId', asString),
      status: o.required('status', EndStatus.fromJson),
      error: o.optional('error', TurnError.fromJson),
      reason: o.optional('reason', asString),
      endedAt: o.optional('endedAt', asInt),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final String turnId;
  final EndStatus status;
  final TurnError? error;
  final String? reason;
  final int? endedAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'TurnEnded',
    'sessionId': sessionId,
    'seq': seq,
    'turnId': turnId,
    'status': status.value,
    if (error case final v?) 'error': v.toJson(),
    'reason': ?reason,
    'endedAt': ?endedAt,
  };
}

final class ItemAdded implements SessionEvent {
  const ItemAdded({required this.sessionId, required this.seq, required this.item});

  factory ItemAdded.fromJson(Object? json) {
    final o = JsonObject(json, 'ItemAdded');
    return ItemAdded(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      item: o.required('item', SessionItem.fromJson),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final SessionItem item;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ItemAdded',
    'sessionId': sessionId,
    'seq': seq,
    'item': item.toJson(),
  };
}

final class ItemUpdated implements SessionEvent {
  const ItemUpdated({required this.sessionId, required this.seq, required this.item});

  factory ItemUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'ItemUpdated');
    return ItemUpdated(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      item: o.required('item', SessionItem.fromJson),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final SessionItem item;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ItemUpdated',
    'sessionId': sessionId,
    'seq': seq,
    'item': item.toJson(),
  };
}

final class ItemDelta implements SessionEvent {
  const ItemDelta({required this.sessionId, required this.seq, required this.itemId, required this.field, required this.delta, this.outputOmitted, this.endStatus, this.exitCode, this.endedAt});

  factory ItemDelta.fromJson(Object? json) {
    final o = JsonObject(json, 'ItemDelta');
    return ItemDelta(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      itemId: o.required('itemId', asString),
      field: o.required('field', ItemDeltaField.fromJson),
      delta: o.required('delta', asString),
      outputOmitted: o.optional('outputOmitted', asBool),
      endStatus: o.optional('endStatus', EndStatus.fromJson),
      exitCode: o.optional('exitCode', asInt),
      endedAt: o.optional('endedAt', asInt),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final String itemId;
  final ItemDeltaField field;
  final String delta;
  final bool? outputOmitted;
  final EndStatus? endStatus;
  final int? exitCode;
  final int? endedAt;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ItemDelta',
    'sessionId': sessionId,
    'seq': seq,
    'itemId': itemId,
    'field': field.value,
    'delta': delta,
    'outputOmitted': ?outputOmitted,
    if (endStatus case final v?) 'endStatus': v.value,
    'exitCode': ?exitCode,
    'endedAt': ?endedAt,
  };
}

enum ItemDeltaField {
  text('text'),
  output('output'),
  task('task'),
  result('result');

  const ItemDeltaField(this.value);
  factory ItemDeltaField.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class SnapshotRequired implements SessionEvent {
  const SnapshotRequired({required this.sessionId, required this.seq});

  factory SnapshotRequired.fromJson(Object? json) {
    final o = JsonObject(json, 'SnapshotRequired');
    return SnapshotRequired(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;

  @override
  Map<String, Object?> toJson() => {
    'type': 'SnapshotRequired',
    'sessionId': sessionId,
    'seq': seq,
  };
}

final class UnknownEvent implements SessionEvent {
  const UnknownEvent({required this.sessionId, required this.seq, required this.originalType});

  factory UnknownEvent.fromJson(Object? json) {
    final o = JsonObject(json, 'unknown-event');
    return UnknownEvent(
      sessionId: o.required('sessionId', asString),
      seq: o.required('seq', asInt),
      originalType: o.required('originalType', asString),
    );
  }

  @override
  final String sessionId;
  @override
  final int seq;
  final String originalType;

  @override
  Map<String, Object?> toJson() => {
    'type': 'unknown-event',
    'sessionId': sessionId,
    'seq': seq,
    'originalType': originalType,
  };
}

final class StreamEnd implements Message {
  const StreamEnd({required this.streamId, this.reason});

  factory StreamEnd.fromJson(Object? json) {
    final o = JsonObject(json, 'StreamEnd');
    return StreamEnd(
      streamId: o.required('streamId', asString),
      reason: o.optional('reason', asString),
    );
  }

  final String streamId;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'StreamEnd',
    'streamId': streamId,
    'reason': ?reason,
  };
}

final class Credit implements Message {
  const Credit({required this.streamId, required this.credit});

  factory Credit.fromJson(Object? json) {
    final o = JsonObject(json, 'Credit');
    return Credit(
      streamId: o.required('streamId', asString),
      credit: o.required('credit', asInt),
    );
  }

  final String streamId;
  final int credit;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Credit',
    'streamId': streamId,
    'credit': credit,
  };
}

/// 客户端定时发送，协商 heartbeat 后才能用。
final class Ping implements Message {
  const Ping();

  factory Ping.fromJson(Object? json) {
    JsonObject(json, 'Ping');
    return const Ping();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'Ping',
  };
}

/// daemon 对 Ping 的回应。
final class Pong implements Message {
  const Pong();

  factory Pong.fromJson(Object? json) {
    JsonObject(json, 'Pong');
    return const Pong();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'Pong',
  };
}

final class RemoteHostCall implements Message {
  const RemoteHostCall({required this.runId, required this.callId, required this.input});

  factory RemoteHostCall.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteHostCall');
    return RemoteHostCall(
      runId: o.required('runId', asString),
      callId: o.required('callId', asString),
      input: o.required('input', RemoteHostInput.fromJson),
    );
  }

  final String runId;
  final String callId;
  final RemoteHostInput input;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteHostCall',
    'runId': runId,
    'callId': callId,
    'input': input.toJson(),
  };
}

sealed class RemoteHostInput {
  factory RemoteHostInput.fromJson(Object? json) => switch (tagOf(json)) {
    'read' => HostRead.fromJson(json),
    'resolve' => HostResolve.fromJson(json),
    'write' => HostWrite.fromJson(json),
    'glob' => HostGlob.fromJson(json),
    'grep' => HostGrep.fromJson(json),
    'exec' => HostExec.fromJson(json),
    'process' => HostProcess.fromJson(json),
    'stdin' => HostStdin.fromJson(json),
    'cancel' => HostCancel.fromJson(json),
    'project' => HostProject.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class HostRead implements RemoteHostInput {
  const HostRead({required this.path, this.encoding});

  factory HostRead.fromJson(Object? json) {
    final o = JsonObject(json, 'read');
    return HostRead(
      path: o.required('path', asString),
      encoding: o.optional('encoding', asString),
    );
  }

  final String path;
  /// 图片和 PDF 按 base64 分块返回，缺省为 UTF-8 文本。
  final String? encoding;

  @override
  Map<String, Object?> toJson() => {
    'type': 'read',
    'path': path,
    'encoding': ?encoding,
  };
}

/// 返回 A 上解析符号链接后的绝对路径，用于判断是否在项目内。路径可以还不存在。
final class HostResolve implements RemoteHostInput {
  const HostResolve({required this.path});

  factory HostResolve.fromJson(Object? json) {
    final o = JsonObject(json, 'resolve');
    return HostResolve(
      path: o.required('path', asString),
    );
  }

  final String path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'resolve',
    'path': path,
  };
}

final class HostWrite implements RemoteHostInput {
  const HostWrite({required this.path, required this.text, required this.offset, required this.last, this.expected});

  factory HostWrite.fromJson(Object? json) {
    final o = JsonObject(json, 'write');
    return HostWrite(
      path: o.required('path', asString),
      text: o.required('text', asString),
      offset: o.required('offset', asInt),
      last: o.required('last', asBool),
      expected: o.optional('expected', asString),
    );
  }

  final String path;
  final String text;
  final int offset;
  final bool last;
  /// 原文件字节的 SHA-256，缺省表示预期文件不存在。A 在写入前核对，不一致时返回 error，不写入。
  final String? expected;

  @override
  Map<String, Object?> toJson() => {
    'type': 'write',
    'path': path,
    'text': text,
    'offset': offset,
    'last': last,
    'expected': ?expected,
  };
}

final class HostGlob implements RemoteHostInput {
  const HostGlob({required this.pattern, this.path});

  factory HostGlob.fromJson(Object? json) {
    final o = JsonObject(json, 'glob');
    return HostGlob(
      pattern: o.required('pattern', asString),
      path: o.optional('path', asString),
    );
  }

  final String pattern;
  final String? path;

  @override
  Map<String, Object?> toJson() => {
    'type': 'glob',
    'pattern': pattern,
    'path': ?path,
  };
}

final class HostGrep implements RemoteHostInput {
  const HostGrep({required this.pattern, this.path, this.glob, this.ignoreCase, this.output, this.fileType, this.before, this.after, this.onlyMatching, this.multiline});

  factory HostGrep.fromJson(Object? json) {
    final o = JsonObject(json, 'grep');
    return HostGrep(
      pattern: o.required('pattern', asString),
      path: o.optional('path', asString),
      glob: o.optional('glob', asString),
      ignoreCase: o.optional('ignoreCase', asBool),
      output: o.optional('output', HostGrepOutput.fromJson),
      fileType: o.optional('fileType', asString),
      before: o.optional('before', asInt),
      after: o.optional('after', asInt),
      onlyMatching: o.optional('onlyMatching', asBool),
      multiline: o.optional('multiline', asBool),
    );
  }

  final String pattern;
  final String? path;
  final String? glob;
  final bool? ignoreCase;
  /// 只列文件，或按文件计数。缺省返回匹配行。
  final HostGrepOutput? output;
  final String? fileType;
  final int? before;
  final int? after;
  final bool? onlyMatching;
  final bool? multiline;

  @override
  Map<String, Object?> toJson() => {
    'type': 'grep',
    'pattern': pattern,
    'path': ?path,
    'glob': ?glob,
    'ignoreCase': ?ignoreCase,
    if (output case final v?) 'output': v.value,
    'fileType': ?fileType,
    'before': ?before,
    'after': ?after,
    'onlyMatching': ?onlyMatching,
    'multiline': ?multiline,
  };
}

/// 只列文件，或按文件计数。缺省返回匹配行。
enum HostGrepOutput {
  files('files'),
  count('count');

  const HostGrepOutput(this.value);
  factory HostGrepOutput.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class HostExec implements RemoteHostInput {
  const HostExec({required this.command, this.timeoutMs});

  factory HostExec.fromJson(Object? json) {
    final o = JsonObject(json, 'exec');
    return HostExec(
      command: o.required('command', asString),
      timeoutMs: o.optional('timeoutMs', asInt),
    );
  }

  final String command;
  final int? timeoutMs;

  @override
  Map<String, Object?> toJson() => {
    'type': 'exec',
    'command': command,
    'timeoutMs': ?timeoutMs,
  };
}

final class HostProcess implements RemoteHostInput {
  const HostProcess();

  factory HostProcess.fromJson(Object? json) {
    JsonObject(json, 'process');
    return const HostProcess();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'process',
  };
}

final class HostStdin implements RemoteHostInput {
  const HostStdin({required this.text});

  factory HostStdin.fromJson(Object? json) {
    final o = JsonObject(json, 'stdin');
    return HostStdin(
      text: o.required('text', asString),
    );
  }

  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'stdin',
    'text': text,
  };
}

final class HostCancel implements RemoteHostInput {
  const HostCancel();

  factory HostCancel.fromJson(Object? json) {
    JsonObject(json, 'cancel');
    return const HostCancel();
  }

  @override
  Map<String, Object?> toJson() => {
    'type': 'cancel',
  };
}

final class HostProject implements RemoteHostInput {
  const HostProject({required this.rules, this.inside, required this.skillDirs});

  factory HostProject.fromJson(Object? json) {
    final o = JsonObject(json, 'project');
    return HostProject(
      rules: o.required('rules', listOf(asString)),
      inside: o.optional('inside', listOf(asString)),
      skillDirs: o.required('skillDirs', listOf(asString)),
    );
  }

  final List<String> rules;
  /// 与 rules 相同，但解析符号链接后不在项目目录内的文件省略。用于规则里的引用。
  final List<String>? inside;
  final List<String> skillDirs;

  @override
  Map<String, Object?> toJson() => {
    'type': 'project',
    'rules': rules,
    'inside': ?inside,
    'skillDirs': skillDirs,
  };
}

final class ResourceCall implements Message {
  const ResourceCall({required this.callId, required this.input});

  factory ResourceCall.fromJson(Object? json) {
    final o = JsonObject(json, 'ResourceCall');
    return ResourceCall(
      callId: o.required('callId', asString),
      input: o.required('input', UseResource.fromJson),
    );
  }

  final String callId;
  final UseResource input;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ResourceCall',
    'callId': callId,
    'input': input.toJson(),
  };
}

final class PeerUpdated implements Message {
  const PeerUpdated({required this.peer});

  factory PeerUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerUpdated');
    return PeerUpdated(
      peer: o.required('peer', PeerTarget.fromJson),
    );
  }

  final PeerTarget peer;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerUpdated',
    'peer': peer.toJson(),
  };
}

final class PeerStreamData implements Message {
  const PeerStreamData({required this.streamId, required this.event});

  factory PeerStreamData.fromJson(Object? json) {
    final o = JsonObject(json, 'PeerStreamData');
    return PeerStreamData(
      streamId: o.required('streamId', asString),
      event: o.required('event', PeerEvent.fromJson),
    );
  }

  final String streamId;
  final PeerEvent event;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PeerStreamData',
    'streamId': streamId,
    'event': event.toJson(),
  };
}

sealed class PeerEvent {
  factory PeerEvent.fromJson(Object? json) => switch (tagOf(json)) {
    'RemoteDelegationChanged' => RemoteDelegationChanged.fromJson(json),
    'RemoteReceipt' => RemoteReceipt.fromJson(json),
    'RemoteTreeChanged' => RemoteTreeChanged.fromJson(json),
    'RemoteRunEvent' => RemoteRunEvent.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class RemoteDelegationChanged implements PeerEvent {
  const RemoteDelegationChanged({required this.key, required this.changeSeq, required this.state, this.childSessionId, required this.revision, this.permissionMode, this.reason, this.pending});

  factory RemoteDelegationChanged.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteDelegationChanged');
    return RemoteDelegationChanged(
      key: o.required('key', RemoteDelegationKey.fromJson),
      changeSeq: o.required('changeSeq', asInt),
      state: o.required('state', DelegationState.fromJson),
      childSessionId: o.optional('childSessionId', asString),
      revision: o.required('revision', asInt),
      permissionMode: o.optional('permissionMode', DelegationPermissionMode.fromJson),
      reason: o.optional('reason', asString),
      pending: o.optional('pending', listOf(AttentionRef.fromJson)),
    );
  }

  final RemoteDelegationKey key;
  final int changeSeq;
  final DelegationState state;
  final String? childSessionId;
  final int revision;
  final DelegationPermissionMode? permissionMode;
  final String? reason;
  final List<AttentionRef>? pending;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteDelegationChanged',
    'key': key.toJson(),
    'changeSeq': changeSeq,
    'state': state.value,
    'childSessionId': ?childSessionId,
    'revision': revision,
    if (permissionMode case final v?) 'permissionMode': v.value,
    'reason': ?reason,
    if (pending case final v?) 'pending': [for (final e in v) e.toJson()],
  };
}

final class RemoteReceipt implements PeerEvent {
  const RemoteReceipt({required this.key, required this.changeSeq, required this.revision, required this.turnId, this.receipt, this.delta});

  factory RemoteReceipt.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteReceipt');
    return RemoteReceipt(
      key: o.required('key', RemoteDelegationKey.fromJson),
      changeSeq: o.required('changeSeq', asInt),
      revision: o.required('revision', asInt),
      turnId: o.required('turnId', asString),
      receipt: o.optional('receipt', DelegationReceipt.fromJson),
      delta: o.optional('delta', ItemDelta.fromJson),
    );
  }

  final RemoteDelegationKey key;
  final int changeSeq;
  final int revision;
  final String turnId;
  final DelegationReceipt? receipt;
  final ItemDelta? delta;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteReceipt',
    'key': key.toJson(),
    'changeSeq': changeSeq,
    'revision': revision,
    'turnId': turnId,
    if (receipt case final v?) 'receipt': v.toJson(),
    if (delta case final v?) 'delta': v.toJson(),
  };
}

final class RemoteTreeChanged implements PeerEvent {
  const RemoteTreeChanged({required this.key, required this.changeSeq});

  factory RemoteTreeChanged.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteTreeChanged');
    return RemoteTreeChanged(
      key: o.required('key', RemoteDelegationKey.fromJson),
      changeSeq: o.required('changeSeq', asInt),
    );
  }

  final RemoteDelegationKey key;
  final int changeSeq;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteTreeChanged',
    'key': key.toJson(),
    'changeSeq': changeSeq,
  };
}

final class RemoteRunEvent implements PeerEvent {
  const RemoteRunEvent({required this.runId, required this.turnId, this.route, required this.data});

  factory RemoteRunEvent.fromJson(Object? json) {
    final o = JsonObject(json, 'RemoteRunEvent');
    return RemoteRunEvent(
      runId: o.required('runId', asString),
      turnId: o.required('turnId', asString),
      route: o.optional('route', asString),
      data: o.required('data', RemoteRunData.fromJson),
    );
  }

  final String runId;
  final String turnId;
  final String? route;
  final RemoteRunData data;

  @override
  Map<String, Object?> toJson() => {
    'type': 'RemoteRunEvent',
    'runId': runId,
    'turnId': turnId,
    'route': ?route,
    'data': data.toJson(),
  };
}

sealed class RemoteRunData {
  factory RemoteRunData.fromJson(Object? json) => switch (tagOf(json)) {
    'ItemAdded' => RemoteItemAdded.fromJson(json),
    'ItemUpdated' => RemoteItemUpdated.fromJson(json),
    'ItemDelta' => RemoteItemDelta.fromJson(json),
    'OutputChunk' => RemoteOutputChunk.fromJson(json),
    'UsageUpdated' => RemoteUsageUpdated.fromJson(json),
    'TurnEnded' => RemoteTurnEnded.fromJson(json),
    'ChildStarted' => RemoteChildStarted.fromJson(json),
    'ChildEnded' => RemoteChildEnded.fromJson(json),
    'InputAccepted' => RemoteInputAccepted.fromJson(json),
    'PlanModeExited' => RemotePlanModeExited.fromJson(json),
    'BackgroundTool' => RemoteBackgroundTool.fromJson(json),
    'BackgroundChanged' => RemoteBackgroundChanged.fromJson(json),
    'Continued' => RemoteContinued.fromJson(json),
    'CallbackCancelled' => RemoteCallbackCancelled.fromJson(json),
    'Callback' => RemoteCallback.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class RemoteItemAdded implements RemoteRunData {
  const RemoteItemAdded({required this.item});

  factory RemoteItemAdded.fromJson(Object? json) {
    final o = JsonObject(json, 'ItemAdded');
    return RemoteItemAdded(
      item: o.required('item', RemoteItem.fromJson),
    );
  }

  final RemoteItem item;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ItemAdded',
    'item': item.toJson(),
  };
}

sealed class RemoteItem {
  factory RemoteItem.fromJson(Object? json) => switch (tagOf(json)) {
    'agentMessage' => AgentMessageItem.fromJson(json),
    'reasoning' => ReasoningItem.fromJson(json),
    'plan' => PlanItem.fromJson(json),
    'tool' => ToolItem.fromJson(json),
    'compaction' => CompactionItem.fromJson(json),
    'error' => ErrorItem.fromJson(json),
    'notice' => NoticeItem.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get id;
  String? get turnId;
  String? get parentItemId;
  int? get startedAt;
  int? get endedAt;
  Map<String, Object?> toJson();
}

final class RemoteItemUpdated implements RemoteRunData {
  const RemoteItemUpdated({required this.item});

  factory RemoteItemUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'ItemUpdated');
    return RemoteItemUpdated(
      item: o.required('item', RemoteItem.fromJson),
    );
  }

  final RemoteItem item;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ItemUpdated',
    'item': item.toJson(),
  };
}

final class RemoteItemDelta implements RemoteRunData {
  const RemoteItemDelta({required this.itemId, required this.field, required this.delta, this.endStatus, this.exitCode});

  factory RemoteItemDelta.fromJson(Object? json) {
    final o = JsonObject(json, 'ItemDelta');
    return RemoteItemDelta(
      itemId: o.required('itemId', asString),
      field: o.required('field', RemoteItemDeltaField.fromJson),
      delta: o.required('delta', asString),
      endStatus: o.optional('endStatus', EndStatus.fromJson),
      exitCode: o.optional('exitCode', asInt),
    );
  }

  final String itemId;
  final RemoteItemDeltaField field;
  final String delta;
  final EndStatus? endStatus;
  final int? exitCode;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ItemDelta',
    'itemId': itemId,
    'field': field.value,
    'delta': delta,
    if (endStatus case final v?) 'endStatus': v.value,
    'exitCode': ?exitCode,
  };
}

enum RemoteItemDeltaField {
  text('text'),
  output('output'),
  task('task'),
  result('result');

  const RemoteItemDeltaField(this.value);
  factory RemoteItemDeltaField.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

/// 超帧输出的 data JSON，按流连续发送，最后一段到达后还原并校验。
final class RemoteOutputChunk implements RemoteRunData {
  const RemoteOutputChunk({required this.text, required this.last});

  factory RemoteOutputChunk.fromJson(Object? json) {
    final o = JsonObject(json, 'OutputChunk');
    return RemoteOutputChunk(
      text: o.required('text', asString),
      last: o.required('last', asBool),
    );
  }

  final String text;
  final bool last;

  @override
  Map<String, Object?> toJson() => {
    'type': 'OutputChunk',
    'text': text,
    'last': last,
  };
}

final class RemoteUsageUpdated implements RemoteRunData {
  const RemoteUsageUpdated({required this.inputTokens, required this.outputTokens, this.contextUsedTokens, this.contextLimitTokens, this.contextReserveTokens, this.contextAutoCompactTokens, this.request, this.context, this.costUsd, this.cacheTtlSeconds});

  factory RemoteUsageUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'UsageUpdated');
    return RemoteUsageUpdated(
      inputTokens: o.required('inputTokens', asInt),
      outputTokens: o.required('outputTokens', asInt),
      contextUsedTokens: o.optional('contextUsedTokens', asInt),
      contextLimitTokens: o.optional('contextLimitTokens', asInt),
      contextReserveTokens: o.optional('contextReserveTokens', asInt),
      contextAutoCompactTokens: o.optional('contextAutoCompactTokens', asInt),
      request: o.optional('request', UsageRequest.fromJson),
      context: o.optional('context', listOf(ContextCategory.fromJson)),
      costUsd: o.optional('costUsd', asNum),
      cacheTtlSeconds: o.optional('cacheTtlSeconds', asInt),
    );
  }

  final int inputTokens;
  final int outputTokens;
  final int? contextUsedTokens;
  final int? contextLimitTokens;
  final int? contextReserveTokens;
  final int? contextAutoCompactTokens;
  final UsageRequest? request;
  final List<ContextCategory>? context;
  final num? costUsd;
  final int? cacheTtlSeconds;

  @override
  Map<String, Object?> toJson() => {
    'type': 'UsageUpdated',
    'inputTokens': inputTokens,
    'outputTokens': outputTokens,
    'contextUsedTokens': ?contextUsedTokens,
    'contextLimitTokens': ?contextLimitTokens,
    'contextReserveTokens': ?contextReserveTokens,
    'contextAutoCompactTokens': ?contextAutoCompactTokens,
    if (request case final v?) 'request': v.toJson(),
    if (context case final v?) 'context': [for (final e in v) e.toJson()],
    'costUsd': ?costUsd,
    'cacheTtlSeconds': ?cacheTtlSeconds,
  };
}

final class RemoteTurnEnded implements RemoteRunData {
  const RemoteTurnEnded({required this.status, this.error, this.finalText, this.reason});

  factory RemoteTurnEnded.fromJson(Object? json) {
    final o = JsonObject(json, 'TurnEnded');
    return RemoteTurnEnded(
      status: o.required('status', EndStatus.fromJson),
      error: o.optional('error', TurnError.fromJson),
      finalText: o.optional('finalText', asString),
      reason: o.optional('reason', asString),
    );
  }

  final EndStatus status;
  final TurnError? error;
  final String? finalText;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'TurnEnded',
    'status': status.value,
    if (error case final v?) 'error': v.toJson(),
    'finalText': ?finalText,
    'reason': ?reason,
  };
}

final class RemoteChildStarted implements RemoteRunData {
  const RemoteChildStarted({this.agentName, required this.id, this.nativeSessionId, this.task, this.watch});

  factory RemoteChildStarted.fromJson(Object? json) {
    final o = JsonObject(json, 'ChildStarted');
    return RemoteChildStarted(
      agentName: o.optional('agentName', asString),
      id: o.required('id', asString),
      nativeSessionId: o.optional('nativeSessionId', asString),
      task: o.optional('task', asString),
      watch: o.optional('watch', asBool),
    );
  }

  final String? agentName;
  final String id;
  final String? nativeSessionId;
  final String? task;
  final bool? watch;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ChildStarted',
    'agentName': ?agentName,
    'id': id,
    'nativeSessionId': ?nativeSessionId,
    'task': ?task,
    'watch': ?watch,
  };
}

final class RemoteChildEnded implements RemoteRunData {
  const RemoteChildEnded({this.agentName, this.durationMs, required this.id, required this.status, this.task, this.result, this.reason});

  factory RemoteChildEnded.fromJson(Object? json) {
    final o = JsonObject(json, 'ChildEnded');
    return RemoteChildEnded(
      agentName: o.optional('agentName', asString),
      durationMs: o.optional('durationMs', asInt),
      id: o.required('id', asString),
      status: o.required('status', EndStatus.fromJson),
      task: o.optional('task', asString),
      result: o.optional('result', asString),
      reason: o.optional('reason', asString),
    );
  }

  final String? agentName;
  final int? durationMs;
  final String id;
  final EndStatus status;
  final String? task;
  final String? result;
  final String? reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ChildEnded',
    'agentName': ?agentName,
    'durationMs': ?durationMs,
    'id': id,
    'status': status.value,
    'task': ?task,
    'result': ?result,
    'reason': ?reason,
  };
}

final class RemoteInputAccepted implements RemoteRunData {
  const RemoteInputAccepted({required this.accepted, this.steerId});

  factory RemoteInputAccepted.fromJson(Object? json) {
    final o = JsonObject(json, 'InputAccepted');
    return RemoteInputAccepted(
      accepted: o.required('accepted', asBool),
      steerId: o.optional('steerId', asString),
    );
  }

  final bool accepted;
  /// 有值时只确认对应插话入队，缺省时确认首条输入。
  final String? steerId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'InputAccepted',
    'accepted': accepted,
    'steerId': ?steerId,
  };
}

final class RemotePlanModeExited implements RemoteRunData {
  const RemotePlanModeExited({this.permissionMode});

  factory RemotePlanModeExited.fromJson(Object? json) {
    final o = JsonObject(json, 'PlanModeExited');
    return RemotePlanModeExited(
      permissionMode: o.optional('permissionMode', PermissionMode.fromJson),
    );
  }

  final PermissionMode? permissionMode;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PlanModeExited',
    if (permissionMode case final v?) 'permissionMode': v.value,
  };
}

/// 轮次结束后仍在运行的命令。首次出现时登记，再次出现时带实际结果，可以晚于 TurnEnded。
final class RemoteBackgroundTool implements RemoteRunData {
  const RemoteBackgroundTool({required this.item});

  factory RemoteBackgroundTool.fromJson(Object? json) {
    final o = JsonObject(json, 'BackgroundTool');
    return RemoteBackgroundTool(
      item: o.required('item', ToolItem.fromJson),
    );
  }

  final ToolItem item;

  @override
  Map<String, Object?> toJson() => {
    'type': 'BackgroundTool',
    'item': item.toJson(),
  };
}

final class RemoteBackgroundChanged implements RemoteRunData {
  const RemoteBackgroundChanged({required this.running, this.tasks});

  factory RemoteBackgroundChanged.fromJson(Object? json) {
    final o = JsonObject(json, 'BackgroundChanged');
    return RemoteBackgroundChanged(
      running: o.required('running', asBool),
      tasks: o.optional('tasks', listOf(BackgroundTask.fromJson)),
    );
  }

  final bool running;
  final List<BackgroundTask>? tasks;

  @override
  Map<String, Object?> toJson() => {
    'type': 'BackgroundChanged',
    'running': running,
    if (tasks case final v?) 'tasks': [for (final e in v) e.toJson()],
  };
}

/// 该轮结束后原生端自己开始续写，等 A 用带 continues 的 send 开新一轮。
final class RemoteContinued implements RemoteRunData {
  const RemoteContinued({required this.text});

  factory RemoteContinued.fromJson(Object? json) {
    final o = JsonObject(json, 'Continued');
    return RemoteContinued(
      text: o.required('text', asString),
    );
  }

  final String text;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Continued',
    'text': text,
  };
}

final class RemoteCallbackCancelled implements RemoteRunData {
  const RemoteCallbackCancelled({required this.callbackId});

  factory RemoteCallbackCancelled.fromJson(Object? json) {
    final o = JsonObject(json, 'CallbackCancelled');
    return RemoteCallbackCancelled(
      callbackId: o.required('callbackId', asString),
    );
  }

  final String callbackId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'CallbackCancelled',
    'callbackId': callbackId,
  };
}

final class RemoteCallback implements RemoteRunData {
  const RemoteCallback({this.answerDelivery, required this.request, this.tool, this.plan, this.synthetic});

  factory RemoteCallback.fromJson(Object? json) {
    final o = JsonObject(json, 'Callback');
    return RemoteCallback(
      answerDelivery: o.optional('answerDelivery', RemoteCallbackAnswerDelivery.fromJson),
      request: o.required('request', RemoteCallbackRequest.fromJson),
      tool: o.optional('tool', ToolItem.fromJson),
      plan: o.optional('plan', PlanItem.fromJson),
      synthetic: o.optional('synthetic', asBool),
    );
  }

  final RemoteCallbackAnswerDelivery? answerDelivery;
  final RemoteCallbackRequest request;
  final ToolItem? tool;
  final PlanItem? plan;
  final bool? synthetic;

  @override
  Map<String, Object?> toJson() => {
    'type': 'Callback',
    if (answerDelivery case final v?) 'answerDelivery': v.value,
    'request': request.toJson(),
    if (tool case final v?) 'tool': v.toJson(),
    if (plan case final v?) 'plan': v.toJson(),
    'synthetic': ?synthetic,
  };
}

enum RemoteCallbackAnswerDelivery {
  collect('collect'),
  steer('steer');

  const RemoteCallbackAnswerDelivery(this.value);
  factory RemoteCallbackAnswerDelivery.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

sealed class RemoteCallbackRequest {
  factory RemoteCallbackRequest.fromJson(Object? json) => switch (tagOf(json)) {
    'approval' => ApprovalItem.fromJson(json),
    'question' => QuestionItem.fromJson(json),
    'toolCall' => RemoteToolCall.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  String get id;
  Map<String, Object?> toJson();
}

final class RemoteToolCall implements RemoteCallbackRequest {
  const RemoteToolCall({required this.id, required this.name, required this.arguments});

  factory RemoteToolCall.fromJson(Object? json) {
    final o = JsonObject(json, 'toolCall');
    return RemoteToolCall(
      id: o.required('id', asString),
      name: o.required('name', asString),
      arguments: o.required('arguments', mapOf(asJson)),
    );
  }

  @override
  final String id;
  final String name;
  final Map<String, Object?> arguments;

  @override
  Map<String, Object?> toJson() => {
    'type': 'toolCall',
    'id': id,
    'name': name,
    'arguments': arguments,
  };
}

final class PluginUpdated implements Message {
  const PluginUpdated({required this.pluginId, this.plugin});

  factory PluginUpdated.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginUpdated');
    return PluginUpdated(
      pluginId: o.required('pluginId', asString),
      plugin: o.optional('plugin', PluginInfo.fromJson),
    );
  }

  final String pluginId;
  final PluginInfo? plugin;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginUpdated',
    'pluginId': pluginId,
    if (plugin case final v?) 'plugin': v.toJson(),
  };
}

final class PluginViewChanged implements Message {
  const PluginViewChanged({required this.pluginId, required this.viewId, this.sessionId, this.projectId});

  factory PluginViewChanged.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginViewChanged');
    return PluginViewChanged(
      pluginId: o.required('pluginId', asString),
      viewId: o.required('viewId', asString),
      sessionId: o.optional('sessionId', asString),
      projectId: o.optional('projectId', asString),
    );
  }

  final String pluginId;
  final String viewId;
  final String? sessionId;
  final String? projectId;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginViewChanged',
    'pluginId': pluginId,
    'viewId': viewId,
    'sessionId': ?sessionId,
    'projectId': ?projectId,
  };
}

final class PluginPanelData implements Message {
  const PluginPanelData({required this.streamId, required this.payload});

  factory PluginPanelData.fromJson(Object? json) {
    final o = JsonObject(json, 'PluginPanelData');
    return PluginPanelData(
      streamId: o.required('streamId', asString),
      payload: o.required('payload', asJson),
    );
  }

  final String streamId;
  final Object? payload;

  @override
  Map<String, Object?> toJson() => {
    'type': 'PluginPanelData',
    'streamId': streamId,
    'payload': payload,
  };
}

sealed class ConnectionPayload {
  factory ConnectionPayload.fromJson(Object? json) => switch (tagOf(json)) {
    'ClientHello' => ClientHello.fromJson(json),
    'HostHello' => HostHello.fromJson(json),
    'ConnectionReject' => ConnectionReject.fromJson(json),
    _ => throw const UnknownVariant(),
  };

  Map<String, Object?> toJson();
}

final class ClientHello implements ConnectionPayload {
  const ClientHello({required this.clientId, required this.name, required this.versions});

  factory ClientHello.fromJson(Object? json) {
    final o = JsonObject(json, 'ClientHello');
    return ClientHello(
      clientId: o.required('clientId', asString),
      name: o.required('name', asString),
      versions: o.required('versions', VersionRange.fromJson),
    );
  }

  final String clientId;
  final String name;
  final VersionRange versions;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ClientHello',
    'clientId': clientId,
    'name': name,
    'versions': versions.toJson(),
  };
}

final class HostHello implements ConnectionPayload {
  const HostHello({required this.deviceId, required this.name});

  factory HostHello.fromJson(Object? json) {
    final o = JsonObject(json, 'HostHello');
    return HostHello(
      deviceId: o.required('deviceId', asString),
      name: o.required('name', asString),
    );
  }

  final String deviceId;
  final String name;

  @override
  Map<String, Object?> toJson() => {
    'type': 'HostHello',
    'deviceId': deviceId,
    'name': name,
  };
}

final class ConnectionReject implements ConnectionPayload {
  const ConnectionReject({required this.reason});

  factory ConnectionReject.fromJson(Object? json) {
    final o = JsonObject(json, 'ConnectionReject');
    return ConnectionReject(
      reason: o.required('reason', ConnectionRejectReason.fromJson),
    );
  }

  final ConnectionRejectReason reason;

  @override
  Map<String, Object?> toJson() => {
    'type': 'ConnectionReject',
    'reason': reason.value,
  };
}

enum ConnectionRejectReason {
  unknownClient('unknown_client'),
  pairingExpired('pairing_expired'),
  pairingUsed('pairing_used'),
  version('version');

  const ConnectionRejectReason(this.value);
  factory ConnectionRejectReason.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class FeedbackSubmission {
  const FeedbackSubmission({required this.text, this.contact, required this.client, this.context, this.files});

  factory FeedbackSubmission.fromJson(Object? json) {
    final o = JsonObject(json);
    return FeedbackSubmission(
      text: o.required('text', asString),
      contact: o.optional('contact', asString),
      client: o.required('client', FeedbackClient.fromJson),
      context: o.optional('context', FeedbackContext.fromJson),
      files: o.optional('files', listOf(FeedbackFile.fromJson)),
    );
  }

  final String text;
  final String? contact;
  final FeedbackClient client;
  final FeedbackContext? context;
  final List<FeedbackFile>? files;

  Map<String, Object?> toJson() => {
    'text': text,
    'contact': ?contact,
    'client': client.toJson(),
    if (context case final v?) 'context': v.toJson(),
    if (files case final v?) 'files': [for (final e in v) e.toJson()],
  };
}

final class FeedbackClient {
  const FeedbackClient({required this.platform, required this.version, required this.os, this.device});

  factory FeedbackClient.fromJson(Object? json) {
    final o = JsonObject(json);
    return FeedbackClient(
      platform: o.required('platform', FeedbackPlatform.fromJson),
      version: o.required('version', asString),
      os: o.required('os', asString),
      device: o.optional('device', asString),
    );
  }

  final FeedbackPlatform platform;
  final String version;
  final String os;
  final String? device;

  Map<String, Object?> toJson() => {
    'platform': platform.value,
    'version': version,
    'os': os,
    'device': ?device,
  };
}

enum FeedbackPlatform {
  macos('macos'),
  windows('windows'),
  linux('linux'),
  ios('ios'),
  android('android');

  const FeedbackPlatform(this.value);
  factory FeedbackPlatform.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

final class FeedbackContext {
  const FeedbackContext({this.page, this.errorCode, this.connection, this.daemonVersion, this.harness});

  factory FeedbackContext.fromJson(Object? json) {
    final o = JsonObject(json);
    return FeedbackContext(
      page: o.optional('page', asString),
      errorCode: o.optional('errorCode', asString),
      connection: o.optional('connection', asString),
      daemonVersion: o.optional('daemonVersion', asString),
      harness: o.optional('harness', asString),
    );
  }

  final String? page;
  final String? errorCode;
  final String? connection;
  final String? daemonVersion;
  final String? harness;

  Map<String, Object?> toJson() => {
    'page': ?page,
    'errorCode': ?errorCode,
    'connection': ?connection,
    'daemonVersion': ?daemonVersion,
    'harness': ?harness,
  };
}

final class FeedbackFile {
  const FeedbackFile({required this.id, required this.kind, required this.name, required this.size});

  factory FeedbackFile.fromJson(Object? json) {
    final o = JsonObject(json);
    return FeedbackFile(
      id: o.required('id', asString),
      kind: o.required('kind', FeedbackFileKind.fromJson),
      name: o.required('name', asString),
      size: o.required('size', asInt),
    );
  }

  final String id;
  final FeedbackFileKind kind;
  final String name;
  final int size;

  Map<String, Object?> toJson() => {
    'id': id,
    'kind': kind.value,
    'name': name,
    'size': size,
  };
}

enum FeedbackFileKind {
  image('image'),
  video('video'),
  log('log');

  const FeedbackFileKind(this.value);
  factory FeedbackFileKind.fromJson(Object? json) => enumOf(values, json, (e) => e.value);

  final String value;
}

const feedbackMaxFiles = 8;
const feedbackMaxFileBytes = {
  FeedbackFileKind.image: 10485760,
  FeedbackFileKind.video: 52428800,
  FeedbackFileKind.log: 2097152,
};
