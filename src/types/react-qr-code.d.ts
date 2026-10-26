declare module 'react-qr-code' {
  import type * as React from 'react';

  export interface QRCodeProps extends React.SVGProps<SVGSVGElement> {
    value?: string;
    size?: number;
    level?: 'L' | 'M' | 'Q' | 'H';
    bgColor?: string;
    fgColor?: string;
    title?: string;
  }

  const QRCode: React.FC<QRCodeProps>;
  export default QRCode;
}

declare module '*.css';
