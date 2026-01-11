declare module 'react-quill' {
    import React from 'react';
    interface ReactQuillProps {
        theme?: string;
        modules?: any;
        formats?: string[];
        value?: string;
        onChange?: (value: string) => void;
        className?: string;
        style?: React.CSSProperties;
    }
    export default class ReactQuill extends React.Component<ReactQuillProps> { }
}
