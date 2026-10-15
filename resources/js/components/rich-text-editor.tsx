import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function RichTextEditor({ id, label, value, onChange, error }: Props) {
  const editor = useRef<HTMLDivElement>(null);
  const selection = useRef<Range | null>(null);
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (editor.current && editor.current.innerHTML !== value) {
      editor.current.innerHTML = value;
    }
  }, [value]);

  const format = (command: string, argument?: string) => {
    editor.current?.focus();
    document.execCommand(command, false, argument);
    onChange(editor.current?.innerHTML ?? '');
  };

  const addLink = () => {
    let url: URL;
    try {
      url = new URL(linkUrl ?? '');
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error();
    } catch {
      setLinkError(true);
      return;
    }
    editor.current?.focus();
    const current = window.getSelection();
    if (selection.current && current) {
      current.removeAllRanges();
      current.addRange(selection.current);
    }
    if (selection.current && !selection.current.collapsed) {
      format('createLink', url.href);
    } else {
      const anchor = document.createElement('a');
      anchor.href = url.href;
      anchor.textContent = url.href;
      format('insertHTML', anchor.outerHTML);
    }
    setLinkUrl(null);
  };

  return (
    <div>
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="mb-2 block text-sm font-medium"
      >
        {label}
      </label>
      <div
        className={`overflow-hidden rounded-xl border bg-content1 ${error ? 'border-danger' : 'border-default-200'}`}
      >
        <div
          className="flex flex-wrap gap-1 border-b border-default-200 p-2"
          role="group"
          aria-label={t('shop.formatting')}
        >
          {(
            [
              ['bold', 'bold', 'B'],
              ['italic', 'italic', 'I'],
              ['insertUnorderedList', 'bulletList', '• ≡'],
              ['insertOrderedList', 'numberedList', '1. ≡'],
              ['removeFormat', 'clearFormat', 'Tx'],
            ] as const
          ).map(([command, key, text]) => (
            <button
              key={command}
              type="button"
              aria-label={t(`shop.${key}`)}
              title={t(`shop.${key}`)}
              className="rounded-md px-3 py-1 text-sm hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-brand-action"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => format(command)}
            >
              {text}
            </button>
          ))}
          <button
            type="button"
            className="rounded-md px-3 py-1 text-sm hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-brand-action"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              const current = window.getSelection();
              selection.current =
                current?.rangeCount &&
                editor.current?.contains(current.anchorNode)
                  ? current.getRangeAt(0).cloneRange()
                  : null;
              setLinkError(false);
              setLinkUrl('https://');
            }}
          >
            {t('shop.addLink')}
          </button>
        </div>
        {linkUrl !== null && (
          <div className="space-y-2 border-b border-default-200 p-3">
            <label className="block text-xs font-medium">
              {t('shop.linkUrl')}
              <input
                autoFocus
                type="url"
                value={linkUrl}
                aria-invalid={linkError}
                onChange={(event) => {
                  setLinkUrl(event.target.value);
                  setLinkError(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addLink();
                  }
                }}
                className="mt-1 w-full rounded-lg border border-default-200 bg-content1 px-3 py-2 text-sm outline-none focus:border-brand-action"
              />
            </label>
            {linkError && (
              <p role="alert" className="text-xs text-danger">
                {t('shop.invalidLink')}
              </p>
            )}
            <div className="flex gap-4 text-xs">
              <button
                type="button"
                onClick={addLink}
                className="font-semibold text-brand-action"
              >
                {t('shop.addLink')}
              </button>
              <button
                type="button"
                onClick={() => setLinkUrl(null)}
                className="text-default-500"
              >
                {t('shop.cancel')}
              </button>
            </div>
          </div>
        )}
        <div
          ref={editor}
          id={id}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={`${id}-label`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          contentEditable
          suppressContentEditableWarning
          className="min-h-36 p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-inset focus:ring-brand-action/30 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_p+p]:mt-2"
          onInput={() => onChange(editor.current?.innerHTML ?? '')}
          onPaste={(event) => {
            event.preventDefault();
            format('insertText', event.clipboardData.getData('text/plain'));
          }}
          onDrop={(event) => event.preventDefault()}
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
