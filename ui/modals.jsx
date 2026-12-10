/* ═════════════════════════════════════════════════════════════════════
   Sofia Accessible Modals (Focus-Trapped, Escape-Safe, High-Contrast)
   ═════════════════════════════════════════════════════════════════════ */

// ─── FER-2013 Facial Emotion Scanner Modal ──────────────────────────
const FerScannerModal = ({
  isOpen,
  onClose,
  companionName,
  cameraActive,
  cameraFacing,
  liveScanActive,
  onToggleLiveScan,
  onToggleFacing,
  ferBusy,
  ferPreviewUrl,
  ferError,
  ferResult,
  videoRef,
  onStartCamera,
  onStopCamera,
  onAnalyze,
  onClearScan,
  onSyncChat,
}) => {
  const handleFilePick = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    onStopCamera();
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') onAnalyze(ev.target.result, false);
    };
    reader.readAsDataURL(file);
  };

  const box = ferResult && ferResult.box ? ferResult.box : null;
  let mirroredBox = null;
  if (box) {
    const srcW = box.srcW || 1;
    const srcH = box.srcH || 1;
    const scale = Math.max(1 / srcW, 1 / srcH);
    const renW = srcW * scale;
    const renH = srcH * scale;
    const offX = (renW - 1) / 2;
    const offY = (renH - 1) / 2;
    const rawX = cameraFacing === 'user' ? Math.max(0, 1 - (box.x + box.w)) : box.x;
    const leftPct = Math.max(0, Math.min(95, (rawX * renW - offX) * 100));
    const topPct = Math.max(0, Math.min(95, (box.y * renH - offY) * 100));
    const widthPct = Math.max(5, Math.min(100 - leftPct, box.w * renW * 100));
    const heightPct = Math.max(5, Math.min(100 - topPct, box.h * renH * 100));
    mirroredBox = { left: `${leftPct}%`, top: `${topPct}%`, width: `${widthPct}%`, height: `${heightPct}%` };
  }

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} titleId="fer-modal-title" maxWidth="max-w-md">
      <div className="flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0">
        <div>
          <h2 id="fer-modal-title" className="font-heading font-bold text-lg text-slate-900 dark:text-white">
            FER-2013 Mood Scan
          </h2>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            On-device face ROI + contrast-enhanced emotion scan
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
          aria-label="Close mood scanner"
        >
          <Icon name="x" className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3.5 overflow-y-auto pr-1">
        {!cameraActive ? (
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onStartCamera()}
              className="min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 px-2 btn-press"
            >
              <Icon name="camera" className="w-4 h-4 shrink-0" />
              <span>Live Cam</span>
            </button>
            <label className="min-h-[44px] rounded-xl border border-emerald-400/70 dark:border-emerald-700 text-emerald-700 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-bold flex items-center justify-center cursor-pointer hover:bg-emerald-100/70 px-2 btn-press">
              <span>Snap Photo</span>
              <input type="file" accept="image/*" capture="user" className="hidden" onChange={handleFilePick} />
            </label>
            <label className="min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-pastelPink-700 dark:text-plum-100 text-xs font-bold flex items-center justify-center cursor-pointer hover:bg-pastelPink-50 dark:hover:bg-plum-800 px-2 btn-press">
              <span>Gallery</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFilePick} />
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => onAnalyze(null, true, { silent: false })}
              disabled={ferBusy}
              className="col-span-2 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold btn-press"
            >
              {ferBusy ? 'Scanning...' : 'Capture & Detect'}
            </button>
            <button
              type="button"
              onClick={onToggleLiveScan}
              className={`min-h-[44px] rounded-xl text-xs font-bold border btn-press ${liveScanActive ? 'bg-pastelPink-500 text-white border-pastelPink-500' : 'border-pastelPink-300 dark:border-plum-600 text-slate-700 dark:text-plum-100'}`}
            >
              {liveScanActive ? 'Auto: ON' : 'Auto: OFF'}
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={onToggleFacing}
                className="flex-1 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-bold btn-press"
                title="Switch front/back camera"
              >
                Flip
              </button>
              <button
                type="button"
                onClick={onStopCamera}
                className="flex-1 min-h-[44px] rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-bold btn-press"
              >
                Stop
              </button>
            </div>
          </div>
        )}

        {cameraActive && (
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-square max-h-60 mx-auto border border-pastelPink-200 dark:border-plum-700">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="w-full h-full object-cover"
              style={{ transform: cameraFacing === 'user' ? 'scaleX(-1)' : 'none' }}
            />
            {mirroredBox && (
              <div
                className="pointer-events-none absolute border-2 border-emerald-400 rounded-xl shadow-[0_0_12px_rgba(52,211,153,0.55)] transition-all duration-150"
                style={mirroredBox}
              />
            )}
            {ferResult && (
              <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex items-center justify-between px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-sm text-white text-[11px] font-bold">
                <span className="capitalize">{ferResult.emoji} {ferResult.emotion}</span>
                <span>{Math.round((ferResult.confidence || 0) * 100)}%</span>
              </div>
            )}
          </div>
        )}

        {!cameraActive && ferPreviewUrl && (
          <div className="flex items-center justify-center gap-3">
            <div className="rounded-2xl overflow-hidden aspect-square w-36 border border-pastelPink-200 dark:border-plum-700">
              <img src={ferPreviewUrl} alt="Scanned selfie" className="w-full h-full object-cover" />
            </div>
            {ferResult && ferResult.faceCropDataUrl && (
              <div className="flex flex-col items-center gap-1">
                <div className="rounded-xl overflow-hidden w-16 h-16 border-2 border-emerald-400 bg-black">
                  <img src={ferResult.faceCropDataUrl} alt="Detected face ROI" className="w-full h-full object-cover" />
                </div>
                <span className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  Face ROI
                </span>
              </div>
            )}
          </div>
        )}

        {ferError && (
          <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border border-red-200 dark:border-red-800">
            {ferError}
          </p>
        )}

        {ferResult && (
          <div className="space-y-2.5 bg-pastelPink-50/70 dark:bg-plum-900/60 p-3.5 rounded-2xl border border-pastelPink-200 dark:border-plum-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{ferResult.emoji || '😊'}</span>
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                    {ferResult.emotion}
                  </span>
                  {ferResult.secondary && ferResult.secondary.confidence > 0.14 && (
                    <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-plum-950/80 text-slate-600 dark:text-plum-200 capitalize">
                      +{ferResult.secondary.emotion}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-pastelPink-700 dark:text-plum-200">
                {Math.round(ferResult.confidence * 100)}% conf
              </span>
            </div>
            <div className="space-y-1.5">
              {Object.entries(ferResult.probabilities || {})
                .sort((a, b) => b[1] - a[1])
                .map(([lbl, prob]) => (
                  <div key={lbl} className="flex items-center gap-2 text-xs">
                    <span className="w-20 capitalize text-slate-800 dark:text-plum-100">{lbl}</span>
                    <div className="flex-1 h-2 bg-white dark:bg-plum-950 rounded-full overflow-hidden">
                      <div className="h-full bg-pastelPink-500 dark:bg-plum-400 transition-all duration-150" style={{ width: `${Math.round(prob * 100)}%` }} />
                    </div>
                    <span className="w-10 text-right font-mono text-[11px]">{Math.round(prob * 100)}%</span>
                  </div>
                ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSyncChat}
                className="flex-1 min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 text-white text-xs font-bold btn-press"
              >
                Share Mood with {companionName}
              </button>
              <button
                type="button"
                onClick={onClearScan}
                className="px-3.5 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-bold text-slate-700 dark:text-plum-100 btn-press"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalDialog>
  );
};

// ─── Virtual Gift Tray Modal ────────────────────────────────────────
const GiftTrayModal = ({ isOpen, onClose, companionName, giftNote, onChangeGiftNote, onSendGift }) => (
  <ModalDialog isOpen={isOpen} onClose={onClose} titleId="gift-modal-title" maxWidth="max-w-md">
    <div className="flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0">
      <h2 id="gift-modal-title" className="font-heading font-bold text-lg text-slate-900 dark:text-white">
        Send a Gift to {companionName}
      </h2>
      <button
        type="button"
        onClick={onClose}
        className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
        aria-label="Close gifts"
      >
        <Icon name="x" className="w-5 h-5" />
      </button>
    </div>

    <div className="space-y-4 overflow-y-auto pr-1">
      <input
        type="text"
        value={giftNote}
        onChange={(e) => onChangeGiftNote(e.target.value)}
        placeholder="Add an optional sweet note..."
        aria-label="Gift note"
        className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {GIFTS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => onSendGift(g)}
            className="p-3 rounded-2xl border border-pastelPink-200/80 dark:border-plum-700 bg-cream-50 dark:bg-plum-900/60 hover:border-pastelPink-500 flex flex-col items-center gap-1 min-h-[76px] btn-press"
          >
            <span className="text-2xl" aria-hidden="true">{g.emoji}</span>
            <span className="text-xs font-bold text-slate-900 dark:text-plum-100">{g.label}</span>
            <span className="text-[11px] font-medium text-pastelPink-600 dark:text-plum-300">+{g.points} pts</span>
          </button>
        ))}
      </div>
    </div>
  </ModalDialog>
);

// ─── Settings & Free Providers Modal ────────────────────────────────
const SettingsModal = ({
  isOpen,
  onClose,
  tempTheme,
  setTempTheme,
  tempMode,
  setTempMode,
  tempBackendUrl,
  setTempBackendUrl,
  tempAuthToken,
  setTempAuthToken,
  tempApiProvider,
  setTempApiProvider,
  tempPollinationsModel,
  setTempPollinationsModel,
  tempGroqKey,
  setTempGroqKey,
  tempGroqModel,
  setTempGroqModel,
  tempOpenrouterKey,
  setTempOpenrouterKey,
  tempOpenrouterModel,
  setTempOpenrouterModel,
  tempOpencodeZenKey,
  setTempOpencodeZenKey,
  tempOpencodeZenModel,
  setTempOpencodeZenModel,
  tempThinkingMode,
  setTempThinkingMode,
  backendProvidersInfo,
  apiTestStatus,
  onTestConnection,
  onOpenTinyAi,
  tinyAiStatus,
  onOpenTinyTts,
  tinyTtsStatus,
  onSave,
}) => (
  <ModalDialog isOpen={isOpen} onClose={onClose} titleId="settings-modal-title" maxWidth="max-w-lg">
    <div className="flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0">
      <div>
        <h2 id="settings-modal-title" className="font-heading font-bold text-lg text-slate-900 dark:text-white">
          Settings & Free AI
        </h2>
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Local Server, Direct Cloud (APK), or Offline Brain
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
        aria-label="Close settings"
      >
        <Icon name="x" className="w-5 h-5" />
      </button>
    </div>

    <div className="space-y-4 overflow-y-auto pr-1 flex-1">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200 block mb-1.5">Theme</span>
        <div className="grid grid-cols-2 gap-1.5 bg-cream-200/80 dark:bg-plum-900 p-1 rounded-xl">
          {['light', 'dark'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTempTheme(t)}
              className={`min-h-[42px] rounded-lg text-xs font-bold capitalize btn-press ${
                tempTheme === t ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'
              }`}
            >
              {t} Mode
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200 block mb-1.5">Execution Mode</span>
        <div className="grid grid-cols-2 gap-1.5 bg-cream-200/80 dark:bg-plum-900 p-1 rounded-xl">
          {[
            { id: 'direct', label: 'Direct Cloud' },
            { id: 'tiny_local', label: 'Tiny AI (10M–500M)' },
            { id: 'backend', label: 'Local Server' },
            { id: 'local', label: 'Offline Rules' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setTempMode(m.id)}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-bold btn-press ${
                tempMode === m.id ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {tempMode === 'tiny_local' && (
        <div className="p-3.5 rounded-2xl bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">On-Device Tiny GGUF Engine</p>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {tinyAiStatus?.loaded ? `Active: ${tinyAiStatus.name}` : tinyAiStatus?.savedUrl ? 'Cached model available — tap to load' : 'Download a 10M–500M model inside APK'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenTinyAi}
            className="w-full min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-bold flex items-center justify-center gap-2 btn-press"
          >
            <Icon name="download" className="w-4 h-4" />
            <span>Open Tiny AI Model Downloader</span>
          </button>
        </div>
      )}

      {tempMode === 'backend' && (
        <div className="space-y-2">
          <div>
            <label htmlFor="cfg-backend-url" className="text-xs font-semibold text-slate-800 dark:text-plum-100 block mb-1">
              FastAPI Server URL
            </label>
            <input
              id="cfg-backend-url"
              type="url"
              value={tempBackendUrl}
              onChange={(e) => setTempBackendUrl(e.target.value)}
              className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="cfg-auth-token" className="text-xs font-semibold text-slate-800 dark:text-plum-100 block mb-1">
              Server Auth Token (Optional for LAN)
            </label>
            <input
              id="cfg-auth-token"
              type="password"
              value={tempAuthToken || ''}
              onChange={(e) => setTempAuthToken && setTempAuthToken(e.target.value)}
              placeholder="APP_AUTH_TOKEN if set on server"
              className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      )}

      {(tempMode === 'direct' || tempMode === 'backend') && (
        <div className="space-y-3 p-3.5 rounded-2xl bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700">
          <span className="text-xs font-bold uppercase tracking-wider text-pastelPink-700 dark:text-plum-200 block">
            Free API Provider
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {Object.values(FREE_PROVIDERS).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setTempApiProvider(p.id)}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-left btn-press ${
                  tempApiProvider === p.id
                    ? 'border-pastelPink-500 bg-white dark:bg-plum-700 text-pastelPink-700 dark:text-white shadow-sm'
                    : 'border-pastelPink-200/70 dark:border-plum-800 text-slate-800 dark:text-plum-200'
                }`}
              >
                <div className="text-xs font-bold">{p.name}</div>
                <div className="text-[11px] opacity-85">{p.badge}</div>
              </button>
            ))}
          </div>

          {tempApiProvider === 'pollinations' && (
            <div className="space-y-2">
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                Keyless free AI — works inside the Android APK without configuring an API key.
              </p>
              <label htmlFor="cfg-poll-model" className="text-xs font-semibold block">Pollinations Model</label>
              <select
                id="cfg-poll-model"
                value={tempPollinationsModel}
                onChange={(e) => setTempPollinationsModel(e.target.value)}
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              >
                {FREE_PROVIDERS.pollinations.models.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          )}

          {tempApiProvider === 'groq' && (
            <div className="space-y-2">
              <label htmlFor="cfg-groq-key" className="text-xs font-semibold block">
                Groq API Key {backendProvidersInfo?.configured?.groq && tempMode === 'backend' ? '(Configured on server)' : ''}
              </label>
              <input
                id="cfg-groq-key"
                type="password"
                value={tempGroqKey}
                onChange={(e) => setTempGroqKey(e.target.value)}
                placeholder="gsk_..."
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              />
              <label htmlFor="cfg-groq-model" className="text-xs font-semibold block">Groq Model</label>
              <select
                id="cfg-groq-model"
                value={tempGroqModel}
                onChange={(e) => setTempGroqModel(e.target.value)}
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              >
                {FREE_PROVIDERS.groq.models.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          )}

          {tempApiProvider === 'openrouter' && (
            <div className="space-y-2">
              <label htmlFor="cfg-or-key" className="text-xs font-semibold block">OpenRouter API Key</label>
              <input
                id="cfg-or-key"
                type="password"
                value={tempOpenrouterKey}
                onChange={(e) => setTempOpenrouterKey(e.target.value)}
                placeholder="sk-or-..."
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              />
              <label htmlFor="cfg-or-model" className="text-xs font-semibold block">OpenRouter Free Model</label>
              <select
                id="cfg-or-model"
                value={tempOpenrouterModel}
                onChange={(e) => setTempOpenrouterModel(e.target.value)}
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              >
                {FREE_PROVIDERS.openrouter.models.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          )}

          {tempApiProvider === 'opencode_zen' && (
            <div className="space-y-2">
              <label htmlFor="cfg-oc-key" className="text-xs font-semibold block">OpenCode Zen API Key</label>
              <input
                id="cfg-oc-key"
                type="password"
                value={tempOpencodeZenKey}
                onChange={(e) => setTempOpencodeZenKey(e.target.value)}
                placeholder="oc_..."
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              />
              <label htmlFor="cfg-oc-model" className="text-xs font-semibold block">OpenCode Zen Free Model</label>
              <select
                id="cfg-oc-model"
                value={tempOpencodeZenModel}
                onChange={(e) => setTempOpencodeZenModel(e.target.value)}
                className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
              >
                {FREE_PROVIDERS.opencode_zen.models.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-slate-800 dark:text-plum-100">Deep Reasoning Mode</span>
            <button
              type="button"
              role="switch"
              aria-checked={tempThinkingMode}
              onClick={() => setTempThinkingMode(!tempThinkingMode)}
              aria-label="Toggle thinking mode"
              className={`w-12 h-7 rounded-full p-1 transition-colors ${tempThinkingMode ? 'bg-pastelPink-500 dark:bg-plum-500' : 'bg-slate-300 dark:bg-plum-800'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${tempThinkingMode ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onTestConnection}
              className="w-full min-h-[44px] rounded-xl border border-pastelPink-400 dark:border-plum-500 text-xs font-bold text-pastelPink-700 dark:text-plum-100 hover:bg-white dark:hover:bg-plum-800 btn-press"
            >
              Test Connection
            </button>
            {apiTestStatus && (
              <p role="status" className={`mt-1.5 text-xs font-medium ${apiTestStatus.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
                {apiTestStatus.msg}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Offline Tiny Neural Voice (Hindi / Hinglish / English) */}
      <div className="p-3.5 rounded-2xl bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">Offline Voice Models (Tiny TTS)</p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {tinyTtsStatus?.loaded ? `Active offline voice: ${tinyTtsStatus.name}` : 'Hindi, Hinglish & English neural voices with device recommender'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenTinyTts}
          className="w-full min-h-[44px] rounded-xl border border-pastelPink-400 dark:border-plum-500 text-xs font-bold text-pastelPink-700 dark:text-plum-100 hover:bg-white dark:hover:bg-plum-800 flex items-center justify-center gap-2 btn-press"
        >
          <Icon name="volume2" className="w-4 h-4" />
          <span>Manage Offline Voice Models (6 Variants)</span>
        </button>
      </div>
    </div>

    <div className="flex gap-2 pt-4 shrink-0">
      <button type="button" onClick={onClose} className="flex-1 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-700 text-xs font-bold btn-press">
        Cancel
      </button>
      <button type="button" onClick={onSave} className="flex-1 min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 text-white text-xs font-bold shadow-sm btn-press">
        Save Settings
      </button>
    </div>
  </ModalDialog>
);

// ─── Edit Profile Modal ─────────────────────────────────────────────
const EditProfileModal = ({
  isOpen,
  onClose,
  tempCompanionAvatar,
  setTempCompanionAvatar,
  tempCompanionName,
  setTempCompanionName,
  tempCompanionBio,
  setTempCompanionBio,
  tempUserName,
  setTempUserName,
  tempUserBio,
  setTempUserBio,
  onSave,
}) => {
  const [avatarError, setAvatarError] = useState('');

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} titleId="profile-modal-title" maxWidth="max-w-md">
      <div className="flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0">
        <h2 id="profile-modal-title" className="font-heading font-bold text-lg text-slate-900 dark:text-white">
          Edit Profiles
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
          aria-label="Close edit profile"
        >
          <Icon name="x" className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1 flex-1">
        <div className="flex flex-col items-center gap-1.5">
          <label className="relative cursor-pointer">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-pastelPink-400">
              <img
                src={tempCompanionAvatar || 'sofia_avatar.jpg'}
                alt="Companion avatar"
                onError={(e) => { e.currentTarget.src = 'sofia_avatar.jpg'; }}
                className="w-full h-full object-cover"
              />
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setAvatarError('');
                try {
                  const compressed = await compressImageFile(f, 256);
                  if (!compressed) throw new Error('Image too large — choose a smaller photo.');
                  setTempCompanionAvatar(compressed);
                } catch (err) {
                  setAvatarError(err?.message || 'Could not load image.');
                } finally {
                  e.target.value = '';
                }
              }}
            />
          </label>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Tap avatar to change photo</span>
          {avatarError && (
            <p role="alert" className="text-xs text-red-700 dark:text-red-300">{avatarError}</p>
          )}
        </div>

        <div>
          <label htmlFor="prof-partner-name" className="text-xs font-bold block mb-1">Partner Name</label>
          <input
            id="prof-partner-name"
            type="text"
            value={tempCompanionName || ''}
            onChange={(e) => setTempCompanionName(e.target.value)}
            className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="prof-partner-bio" className="text-xs font-bold block mb-1">Partner Bio</label>
          <textarea
            id="prof-partner-bio"
            rows="2"
            value={tempCompanionBio || ''}
            onChange={(e) => setTempCompanionBio(e.target.value)}
            className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white resize-none"
          />
        </div>
        <div>
          <label htmlFor="prof-user-name" className="text-xs font-bold block mb-1">Your Name</label>
          <input
            id="prof-user-name"
            type="text"
            value={tempUserName || ''}
            onChange={(e) => setTempUserName(e.target.value)}
            placeholder="What should they call you?"
            className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="prof-user-bio" className="text-xs font-bold block mb-1">About You</label>
          <textarea
            id="prof-user-bio"
            rows="2"
            value={tempUserBio || ''}
            onChange={(e) => setTempUserBio(e.target.value)}
            placeholder="Your hobbies, daily routine, likes..."
            className="w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white resize-none"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-4 shrink-0">
        <button type="button" onClick={onClose} className="flex-1 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-700 text-xs font-bold btn-press">
          Cancel
        </button>
        <button type="button" onClick={onSave} className="flex-1 min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 text-white text-xs font-bold btn-press">
          Save Profile
        </button>
      </div>
    </ModalDialog>
  );
};

// ─── Interactive Voice & Video Call Overlay Modal ───────────────────
const CallOverlayModal = ({
  activeCall,
  companionAvatar,
  companionName,
  callStatus,
  callPhase,
  callTime,
  isMuted,
  speakerOn,
  videoOn,
  micLevel,
  liveTranscript,
  companionLine,
  speechAvailable,
  speechStatusMsg,
  speechLang,
  onChangeSpeechLang,
  onTapOrb,
  callVideoRef,
  onToggleMute,
  onToggleSpeaker,
  onToggleVideo,
  onSendCallText,
  onEndCall,
}) => {
  const [quickSay, setQuickSay] = useState('');
  const callPanelRef = useRef(null);
  useFocusTrap(!!activeCall, callPanelRef, onEndCall);
  if (!activeCall) return null;

  const formatted = `${String(Math.floor(callTime / 60)).padStart(2, '0')}:${String(callTime % 60).padStart(2, '0')}`;
  const phaseLabel = callStatus !== 'Connected'
    ? callStatus
    : callPhase === 'speaking'
      ? `${companionName} speaking · tap orb to interrupt`
      : callPhase === 'thinking'
        ? `${companionName} thinking...`
        : callPhase === 'muted'
          ? 'Microphone muted'
          : callPhase === 'permission_needed'
            ? 'Mic permission needed · tap orb'
            : callPhase === 'unavailable'
              ? 'Voice mic unavailable · type below'
              : callPhase === 'paused'
                ? 'Listening paused · tap orb to speak'
                : 'Listening... speak naturally';

  const orbRingClass = callStatus !== 'Connected'
    ? 'border-white/30'
    : callPhase === 'speaking'
      ? 'border-pastelPink-400 scale-105 shadow-[0_0_28px_rgba(244,63,94,0.45)]'
      : callPhase === 'listening'
        ? 'border-emerald-400 shadow-[0_0_28px_rgba(52,211,153,0.4)]'
        : callPhase === 'permission_needed' || callPhase === 'unavailable' || callPhase === 'paused'
          ? 'border-amber-400 border-dashed'
          : 'border-white/30';

  const handleQuickSend = () => {
    const clean = quickSay.trim();
    if (!clean) return;
    setQuickSay('');
    onSendCallText(clean);
  };

  return (
    <div
      ref={callPanelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${companionName} ${activeCall} call`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-[#160B29] via-[#0B0616] to-black text-white p-5 sm:p-6 animate-fade-in"
      style={{
        paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      {/* Top Status Bar, Voice Language & Optional Front Camera PiP */}
      <div className="w-full max-w-md flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-left">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-pastelPink-200 font-semibold">
            <span className={`w-2 h-2 rounded-full ${callStatus === 'Connected' ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
            <span>{activeCall} Call · {callStatus === 'Connected' ? formatted : 'Ringing'}</span>
          </span>
          <div className="inline-flex rounded-full bg-white/10 p-0.5" role="group" aria-label="Speech language">
            {SPEECH_LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSpeechLang(opt.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                  speechLang === opt.id
                    ? 'bg-pastelPink-500 text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {videoOn && (
          <div className="w-24 h-32 rounded-2xl overflow-hidden border-2 border-white/25 bg-black shadow-lg shrink-0">
            <video ref={callVideoRef} playsInline muted autoPlay className="w-full h-full object-cover scale-x-[-1]" />
          </div>
        )}
      </div>

      {/* Interactive Center Portrait, Voice Wave & Live Captions */}
      <div className="flex flex-col items-center max-w-md w-full text-center space-y-4 my-auto">
        <button
          type="button"
          onClick={onTapOrb}
          disabled={callStatus !== 'Connected' || callPhase === 'thinking'}
          aria-label={callPhase === 'speaking' ? `Interrupt ${companionName} and speak` : 'Tap to speak or resume microphone'}
          className="relative rounded-full focus-visible:ring-2 focus-visible:ring-emerald-400 btn-press"
        >
          <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 transition-all ${orbRingClass}`}>
            <img
              src={companionAvatar || 'sofia_avatar.jpg'}
              alt={companionName}
              onError={(e) => { e.currentTarget.src = 'sofia_avatar.jpg'; }}
              className="w-full h-full object-cover"
            />
          </div>
          {(callStatus !== 'Connected' || callPhase === 'speaking' || callPhase === 'listening') && (
            <div className="absolute inset-0 rounded-full ring-pulse" aria-hidden="true" />
          )}
        </button>

        <div>
          <h2 className="font-heading font-bold text-2xl">{companionName}</h2>
          <p className={`text-xs mt-1 font-medium ${
            callPhase === 'listening'
              ? 'text-emerald-300'
              : callPhase === 'permission_needed' || callPhase === 'unavailable' || callPhase === 'paused'
                ? 'text-amber-300'
                : 'text-plum-200'
          }`}>
            {phaseLabel}
          </p>
        </div>

        {/* Dynamic Voice Bars */}
        <div className="flex items-end justify-center gap-1 h-7" aria-hidden="true">
          {[35, 62, 85, 50, 92, 68, 40].map((base, idx) => {
            const boost = callPhase === 'speaking'
              ? base
              : callPhase === 'listening'
                ? Math.max(20, Math.min(100, base * 0.38 + micLevel * 0.72))
                : 18;
            return (
              <span
                key={idx}
                className={`w-1.5 rounded-full transition-all duration-150 ${
                  callPhase === 'speaking' ? 'bg-pastelPink-400 waveform-bar-active' : callPhase === 'listening' ? 'bg-emerald-400' : 'bg-white/25'
                }`}
                style={{ height: `${boost}%`, animationDelay: `${idx * 0.08}s` }}
              />
            );
          })}
        </div>

        {/* Live Captions & Actionable Voice Status */}
        <div className="w-full space-y-2 min-h-[76px]">
          {companionLine && (
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-sm text-white/95 leading-snug">
              {companionLine}
            </div>
          )}
          {liveTranscript && (
            <p className="text-xs text-emerald-300/95 px-2 leading-snug">
              You: "{liveTranscript}"
            </p>
          )}
          {speechStatusMsg && (
            <p className="text-[11px] text-amber-200/90 bg-amber-500/15 border border-amber-400/25 rounded-xl px-3 py-1.5">
              {speechStatusMsg}
            </p>
          )}
        </div>

        {/* Quick Spoken Line / Tap-to-Talk Backup Input */}
        {callStatus === 'Connected' && (
          <div className="w-full space-y-2 pt-1">
            {!speechAvailable && (
              <p className="text-[11px] text-white/60">Quick lines & text still trigger voice replies:</p>
            )}
            <div className="flex flex-wrap justify-center gap-1.5">
              {['Hey babe', 'Miss me?', 'Kya chal raha hai?', 'Love you'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onSendCallText(chip)}
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 btn-press"
                >
                  {chip}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={quickSay}
                onChange={(e) => setQuickSay(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleQuickSend(); }}
                placeholder="Type to say during call..."
                aria-label="Speak line during call"
                className="flex-1 text-base sm:text-xs px-3.5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none focus:border-pastelPink-400"
              />
              <button
                type="button"
                disabled={!quickSay.trim()}
                onClick={handleQuickSend}
                aria-label="Send spoken line"
                className="touch-target rounded-full bg-pastelPink-500 hover:bg-pastelPink-600 text-white flex items-center justify-center disabled:opacity-40 btn-press"
              >
                <Icon name="send" className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Call Controls (Android 48dp+ Safe Spacing) */}
      <div className="flex items-center justify-center gap-4 pt-3">
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          className={`w-12 h-12 rounded-full border flex items-center justify-center btn-press ${
            isMuted ? 'bg-red-500/35 border-red-400 text-white' : 'bg-white/15 border-white/25 text-white'
          }`}
        >
          <Icon name={isMuted ? 'micOff' : 'mic'} className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSpeaker}
          aria-pressed={speakerOn}
          aria-label={speakerOn ? 'Mute speaker voice' : 'Unmute speaker voice'}
          className={`w-12 h-12 rounded-full border flex items-center justify-center btn-press ${
            !speakerOn ? 'bg-amber-500/35 border-amber-400 text-white' : 'bg-white/15 border-white/25 text-white'
          }`}
        >
          <Icon name={speakerOn ? 'volume2' : 'volumeX'} className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleVideo}
          aria-pressed={videoOn}
          aria-label={videoOn ? 'Turn camera off' : 'Turn camera on'}
          className={`w-12 h-12 rounded-full border flex items-center justify-center btn-press ${
            videoOn ? 'bg-pastelPink-500 border-pastelPink-400 text-white' : 'bg-white/15 border-white/25 text-white'
          }`}
        >
          <Icon name={videoOn ? 'video' : 'videoOff'} className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onEndCall}
          aria-label="End call"
          className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg btn-press"
        >
          <Icon name="phoneOff" className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

const LightboxModal = ({ imageUrl, onClose }) => (
  <ModalDialog isOpen={!!imageUrl} onClose={onClose} titleId="lightbox-title" maxWidth="max-w-md">
    <div className="flex items-center justify-between mb-3">
      <h2 id="lightbox-title" className="text-sm font-bold text-slate-900 dark:text-white">Shared Photo</h2>
      <button
        type="button"
        onClick={onClose}
        className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
        aria-label="Close photo"
      >
        <Icon name="x" className="w-5 h-5" />
      </button>
    </div>
    {imageUrl && <img src={imageUrl} alt="Shared preview" className="w-full rounded-2xl object-contain lightbox-max-h" />}
  </ModalDialog>
);

// ─── Local Tiny AI Downloader & On-Device Model Manager Modal ────────
const TinyAiModal = ({
  isOpen,
  onClose,
  tinyAiStatus,
  cachedModels,
  downloadProgress,
  downloadingId,
  tinyError,
  onDownloadModel,
  onCancelDownload,
  onDeleteModel,
  onLoadLocalFile,
}) => {
  const [customUrl, setCustomUrl] = useState('');
  const catalog = (window.LocalTinyAI && window.LocalTinyAI.CATALOG) || [];
  const cachedSet = new Set((cachedModels || []).map((c) => c.url));

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} titleId="tiny-ai-modal-title" maxWidth="max-w-lg">
      <div className="flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0">
        <div>
          <h2 id="tiny-ai-modal-title" className="font-heading font-bold text-lg text-slate-900 dark:text-white">
            Local Tiny AI (10M–500M)
          </h2>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Download tiny GGUF models directly in APK &amp; run 100% offline
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
          aria-label="Close Local Tiny AI manager"
        >
          <Icon name="x" className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto pr-1 flex-1">
        {/* Active Status */}
        <div className="rounded-2xl p-3.5 bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-pastelPink-700 dark:text-plum-200">
              Engine Status
            </div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5">
              {tinyAiStatus?.loaded
                ? `Loaded & Active: ${tinyAiStatus.name}`
                : 'No tiny model loaded in RAM yet'}
            </div>
          </div>
          <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            tinyAiStatus?.loaded
              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
              : 'bg-cream-200 dark:bg-plum-800 text-slate-700 dark:text-plum-200'
          }`}>
            {tinyAiStatus?.loaded ? 'Ready Offline' : 'Idle'}
          </span>
        </div>

        {/* Live Download Progress */}
        {downloadProgress && (
          <div role="status" aria-live="polite" className="rounded-2xl p-3.5 surface-card space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
              <span>
                {downloadProgress.stage === 'loading'
                  ? 'Initializing WebAssembly weights...'
                  : `Downloading model (${downloadProgress.percent}%)`}
              </span>
              {downloadProgress.total > 0 && (
                <span className="font-mono text-[11px]">
                  {(downloadProgress.loaded / 1048576).toFixed(1)} / {(downloadProgress.total / 1048576).toFixed(1)} MB
                </span>
              )}
            </div>
            <div className="w-full h-2.5 bg-cream-200 dark:bg-plum-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-pastelPink-500 dark:bg-plum-400 transition-all duration-150"
                style={{ width: `${downloadProgress.percent}%` }}
              />
            </div>
            {downloadingId && (
              <button
                type="button"
                onClick={onCancelDownload}
                className="w-full min-h-[40px] rounded-xl border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-xs font-bold btn-press"
              >
                Cancel Download
              </button>
            )}
          </div>
        )}

        {tinyError && (
          <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border border-red-200 dark:border-red-800">
            {tinyError}
          </p>
        )}

        {/* Verified 10M–500M GGUF Catalog */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200">
            Verified Tiny Models (10M–500M Parameters)
          </div>
          {catalog.map((m) => {
            const isCached = cachedSet.has(m.url);
            const isLoaded = tinyAiStatus?.loaded && tinyAiStatus?.url === m.url;
            const isBusy = downloadingId === m.id;
            return (
              <div
                key={m.id}
                className={`p-3.5 rounded-2xl border transition-colors ${
                  isLoaded
                    ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-900/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{m.name}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-pastelPink-100 dark:bg-plum-800 text-pastelPink-700 dark:text-plum-200 font-semibold">
                        {m.params} · {m.quant}
                      </span>
                      {isCached && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">
                          Cached
                        </span>
                      )}
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                      {m.desc} ({m.sizeMB} MB)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    disabled={!!downloadingId || isLoaded}
                    onClick={() => onDownloadModel(m)}
                    className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 btn-press ${
                      isLoaded
                        ? 'bg-emerald-600 text-white cursor-default'
                        : downloadingId
                          ? 'bg-cream-200 dark:bg-plum-800 text-slate-500 cursor-not-allowed'
                          : 'bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white'
                    }`}
                  >
                    <Icon name={isLoaded ? 'check' : 'download'} className="w-4 h-4" />
                    <span>
                      {isLoaded
                        ? 'Active in Chat'
                        : isBusy
                          ? 'Working...'
                          : isCached
                            ? 'Load & Activate'
                            : `Download (${m.sizeMB} MB)`}
                    </span>
                  </button>
                  {isCached && (
                    <button
                      type="button"
                      disabled={!!downloadingId}
                      onClick={() => onDeleteModel(m.url)}
                      aria-label={`Delete cached ${m.name}`}
                      className="touch-target rounded-xl border border-pastelPink-300 dark:border-plum-700 text-red-600 dark:text-red-300 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40 btn-press"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom 10M–500M GGUF URL or Local File */}
        <div className="p-3.5 rounded-2xl surface-card space-y-2.5">
          <label htmlFor="custom-gguf-url" className="text-xs font-bold block text-slate-900 dark:text-white">
            Custom 10M–500M GGUF URL or Local File
          </label>
          <div className="flex gap-2">
            <input
              id="custom-gguf-url"
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://huggingface.co/.../model-q4_k_m.gguf"
              className="flex-1 text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
            />
            <button
              type="button"
              disabled={!customUrl.trim() || !!downloadingId}
              onClick={() => onDownloadModel(customUrl.trim())}
              className="touch-target px-3.5 rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-bold btn-press disabled:opacity-50"
            >
              Get
            </button>
          </div>
          <label className={`w-full min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-bold text-pastelPink-700 dark:text-plum-100 flex items-center justify-center gap-2 btn-press ${downloadingId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-pastelPink-50 dark:hover:bg-plum-800'}`}>
            <Icon name="download" className="w-4 h-4" />
            <span>Import .gguf File from Phone Storage</span>
            <input
              type="file"
              accept=".gguf"
              disabled={!!downloadingId}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) onLoadLocalFile(file);
              }}
            />
          </label>
          {(() => {
            const catalogUrls = new Set(catalog.map((m) => m.url));
            const customCached = (cachedModels || []).filter((c) => !catalogUrls.has(c.url));
            if (customCached.length === 0) return null;
            return (
              <div className="pt-2 border-t border-pastelPink-200/50 dark:border-plum-800 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-plum-300">
                  Cached Custom Models
                </div>
                {customCached.map((c) => (
                  <div key={c.url} className="flex items-center justify-between gap-2 text-xs bg-cream-50 dark:bg-plum-950/60 px-2.5 py-1.5 rounded-xl border border-pastelPink-200/70 dark:border-plum-800">
                    <span className="truncate font-medium text-slate-800 dark:text-plum-100">
                      {c.url.split('/').pop()} ({c.sizeMB} MB)
                    </span>
                    <button
                      type="button"
                      disabled={!!downloadingId}
                      onClick={() => onDeleteModel(c.url)}
                      aria-label={`Delete cached ${c.url.split('/').pop()}`}
                      className="touch-target shrink-0 text-red-600 dark:text-red-300 flex items-center justify-center btn-press"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
    </ModalDialog>
  );
};

// ─── Offline Tiny Neural TTS Manager Modal (6 Variants + Device Recommender) ─
const TinyTtsModal = ({
  isOpen,
  onClose,
  tinyTtsStatus,
  cachedVoices,
  downloadProgress,
  downloadingId,
  ttsError,
  currentGenderMode,
  speechLang,
  onDownloadVoice,
  onCancelDownload,
  onDeleteVoice,
  onTestVoice,
}) => {
  const rec = (typeof window !== 'undefined' && window.LocalTinyTTS)
    ? window.LocalTinyTTS.recommendVoices({ genderMode: currentGenderMode, speechLang })
    : { device: { ramGB: 3, cores: 4, wasmSimd: true, tier: 'balanced' }, voices: [], bestMatch: null };
  const cachedSet = new Set((cachedVoices || []).map((v) => v.id));

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} titleId="tiny-tts-modal-title" maxWidth="max-w-lg">
      <div className="flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0">
        <div>
          <h2 id="tiny-tts-modal-title" className="font-heading font-bold text-lg text-slate-900 dark:text-white">
            Offline Tiny Voice (TTS)
          </h2>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Hindi, Hinglish &amp; English neural speech · runs 100% offline once cached
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press"
          aria-label="Close Offline Voice Manager"
        >
          <Icon name="x" className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto pr-1 flex-1">
        {/* Detected Device Profile & Active Status */}
        <div className="rounded-2xl p-3.5 bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-pastelPink-700 dark:text-plum-200">
                Voice Engine · {rec.device.ramGB} GB RAM · {rec.device.cores} Cores {rec.device.wasmSimd ? '· SIMD' : ''}
              </div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5">
                {tinyTtsStatus?.loaded
                  ? `Active Offline: ${tinyTtsStatus.name}`
                  : 'Using Android / Browser System Voice (no model loaded)'}
              </div>
            </div>
            <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
              tinyTtsStatus?.loaded
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                : 'bg-cream-200 dark:bg-plum-800 text-slate-700 dark:text-plum-200'
            }`}>
              {tinyTtsStatus?.loaded ? 'Offline Ready' : rec.device.tier.toUpperCase()}
            </span>
          </div>
          {tinyTtsStatus?.loaded && (
            <button
              type="button"
              onClick={onTestVoice}
              className="w-full min-h-[38px] rounded-xl bg-white dark:bg-plum-800 border border-pastelPink-300 dark:border-plum-600 text-xs font-bold text-pastelPink-700 dark:text-white flex items-center justify-center gap-1.5 btn-press"
            >
              <Icon name="volume2" className="w-4 h-4" />
              <span>Test Voice Sample (Hinglish &amp; English)</span>
            </button>
          )}
        </div>

        {/* Live Download Progress */}
        {downloadProgress && (
          <div role="status" aria-live="polite" className="rounded-2xl p-3.5 surface-card space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
              <span>
                {downloadProgress.stage === 'engine'
                  ? `Downloading ONNX engine (${downloadProgress.percent}%)`
                  : downloadProgress.stage === 'phonemes'
                    ? `Caching Hindi/English phonemes (${downloadProgress.percent}%)`
                    : downloadProgress.stage === 'loading'
                      ? 'Initializing voice model...'
                      : `Downloading voice weights (${downloadProgress.percent}%)`}
              </span>
              {downloadProgress.total > 0 && (
                <span className="font-mono text-[11px]">
                  {(downloadProgress.loaded / 1048576).toFixed(1)} / {(downloadProgress.total / 1048576).toFixed(1)} MB
                </span>
              )}
            </div>
            <div className="w-full h-2.5 bg-cream-200 dark:bg-plum-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-pastelPink-500 dark:bg-plum-400 transition-all duration-150"
                style={{ width: `${downloadProgress.percent}%` }}
              />
            </div>
            {downloadingId && (
              <button
                type="button"
                onClick={onCancelDownload}
                className="w-full min-h-[38px] rounded-xl border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-xs font-bold btn-press"
              >
                Cancel Download
              </button>
            )}
          </div>
        )}

        {ttsError && (
          <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border border-red-200 dark:border-red-800">
            {ttsError}
          </p>
        )}

        {/* 6 Recommended Voice Variants */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200">
            Tiny Neural Voices (Sorted for Your Device)
          </div>
          {rec.voices.map((v) => {
            const isCached = cachedSet.has(v.id);
            const isLoaded = tinyTtsStatus?.loaded && tinyTtsStatus?.voiceId === v.id;
            const isBusy = downloadingId === v.id;
            return (
              <div
                key={v.id}
                className={`p-3.5 rounded-2xl border transition-colors ${
                  isLoaded
                    ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : v.recommended
                      ? 'border-pastelPink-400 dark:border-plum-400 bg-white dark:bg-plum-900/70'
                      : 'border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-900/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{v.name}</span>
                      {v.recommended && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-pastelPink-500 text-white font-bold">
                          Recommended
                        </span>
                      )}
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-pastelPink-100 dark:bg-plum-800 text-pastelPink-700 dark:text-plum-200 font-semibold">
                        {v.langLabel}
                      </span>
                      {isCached && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">
                          Cached Offline
                        </span>
                      )}
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                      {v.desc} ({v.sizeMB} MB · {v.recommendReason})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    disabled={!!downloadingId || isLoaded}
                    onClick={() => onDownloadVoice(v)}
                    className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 btn-press ${
                      isLoaded
                        ? 'bg-emerald-600 text-white cursor-default'
                        : downloadingId
                          ? 'bg-cream-200 dark:bg-plum-800 text-slate-500 cursor-not-allowed'
                          : 'bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white'
                    }`}
                  >
                    <Icon name={isLoaded ? 'check' : 'download'} className="w-4 h-4" />
                    <span>
                      {isLoaded
                        ? 'Active Offline Voice'
                        : isBusy
                          ? 'Preparing...'
                          : isCached
                            ? 'Load & Activate'
                            : `Download (${v.sizeMB} MB)`}
                    </span>
                  </button>
                  {isCached && (
                    <button
                      type="button"
                      disabled={!!downloadingId}
                      onClick={() => onDeleteVoice(v.id)}
                      aria-label={`Delete cached ${v.name}`}
                      className="touch-target rounded-xl border border-pastelPink-300 dark:border-plum-700 text-red-600 dark:text-red-300 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40 btn-press"
                    >
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalDialog>
  );
};
