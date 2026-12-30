export default function ConfirmModal({
  title,
  message,
  loading,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-label={title} className="bg-surface border border-line rounded-[22px] p-6 md:p-8 max-w-sm w-full flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-text m-0">{title}</h3>
        <p className="text-sm text-muted m-0">{message}</p>
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onCancel} disabled={loading} className="min-h-11 px-5 rounded-full bg-transparent text-muted font-semibold text-sm border-2 border-line cursor-pointer font-body disabled:opacity-50">
            Annuler
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className="min-h-11 px-5 rounded-full bg-pink text-dark font-bold text-sm border-0 cursor-pointer font-body disabled:opacity-50">
            {loading ? "Suppression…" : "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}
