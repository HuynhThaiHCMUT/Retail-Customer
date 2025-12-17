import React, { createContext, useContext, useState, type ReactNode } from "react";
import './dialog.css';
import { CheckCircle, XCircle, AlertTriangle, Info as InfoIcon } from 'lucide-react';

type DialogType = 'success' | 'error' | 'danger' | 'info' | 'confirm' | 'alert';

export interface DialogOptions {
  title?: string;
  message: string;
  type?: DialogType;
  confirmText?: string;
  cancelText?: string;
}

type InternalDialog = DialogOptions & {
  resolve: (value?: boolean | void) => void;
};

interface DialogContextValue {
  show: (opts: DialogOptions) => Promise<boolean | void>;
  confirm: (message: string, title?: string) => Promise<boolean>;
  alert: (message: string, title?: string, type?: Exclude<DialogType, 'confirm'>) => Promise<void>;
  success: (message: string, title?: string) => Promise<void>;
  error: (message: string, title?: string) => Promise<void>;
  info: (message: string, title?: string) => Promise<void>;
}

const DialogContext = createContext<DialogContextValue | undefined>(undefined);

export const DialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [dialog, setDialog] = useState<InternalDialog | null>(null);

  function show(opts: DialogOptions) {
    return new Promise<boolean | void>((resolve) => {
      setDialog({ ...opts, resolve });
    });
  }

  function confirm(message: string, title = 'Xác nhận') {
    return show({ message, title, type: 'confirm', confirmText: 'OK', cancelText: 'Huỷ' }) as Promise<boolean>;
  }

  function alert(message: string, title = 'Thông báo', type: Exclude<DialogType, 'confirm'> = 'info') {
    return show({ message, title, type, confirmText: 'OK' }) as Promise<void>;
  }

  function success(message: string, title = 'Thành công') {
    return alert(message, title, 'success');
  }
  function error(message: string, title = 'Lỗi') {
    return alert(message, title, 'error');
  }
  function info(message: string, title = 'Thông tin') {
    return alert(message, title, 'info');
  }

  function handleClose(result?: boolean | void) {
    if (!dialog) return;
    const { resolve } = dialog;
    resolve(result);
    setDialog(null);
  }

  function getIcon(type?: DialogType) {
    switch (type) {
      case 'success':
        return (<CheckCircle className="dialog__svg" />);
      case 'error':
        return (<XCircle className="dialog__svg" />);
      case 'danger':
        return (<AlertTriangle className="dialog__svg" />);
      case 'confirm':
      case 'info':
      default:
        return (<InfoIcon className="dialog__svg" />);
    }
  }

  return (
    <DialogContext.Provider value={{ show, confirm, alert, success, error, info }}>
      {children}

      {dialog && (
        <div className="dialog-overlay" role="presentation" onMouseDown={() => handleClose(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            className={`dialog dialog--${dialog.type ?? 'info'}`}
            onMouseDown={(e) => e.stopPropagation()} // prevent overlay click from closing when clicking dialog
          >
            <div className="dialog__header">
              <div className="dialog__icon" aria-hidden>
                {getIcon(dialog.type)}
              </div>
              <div className="dialog__titles">
                <div id="dialog-title" className="dialog__title">{dialog.title ?? ''}</div>
                <div className="dialog__message">{dialog.message}</div>
              </div>
            </div>

            <div className="dialog__actions">
              {dialog.cancelText ? (
                <button className="btn btn--ghost" onClick={() => handleClose(false)}>{dialog.cancelText}</button>
              ) : null}

              <button
                className={`btn ${dialog.type === 'danger' || dialog.type === 'error' ? 'btn--danger' : 'btn--primary'}`}
                onClick={() => handleClose(true)}
              >
                {dialog.confirmText ?? 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useDialog() {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialog must be used within a DialogProvider');
  return ctx;
}
