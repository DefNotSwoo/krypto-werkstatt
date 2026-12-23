import { useEffect, useImperativeHandle, useRef } from 'react';
import type { Ref } from 'react';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { basicSetup } from 'codemirror';

export interface EditorGriff {
  /** Ersetzt den ganzen Code. Strg+Z macht es rückgängig. */
  ersetze: (code: string) => void;
}

interface Props {
  start: string;
  onAendern: (code: string) => void;
  onStarten: () => void;
  ref?: Ref<EditorGriff>;
}

const FARBEN = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: '#96330a', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: '#1f6b43' },
  { tag: [tags.number, tags.bool, tags.null], color: '#7a3b8f' },
  { tag: tags.comment, color: '#4d6065' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#1f5a66' },
]);

const AUSSEHEN = EditorView.theme({
  '&': { fontSize: '0.95rem', backgroundColor: '#fff' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.55', minHeight: '18rem', maxHeight: '36rem' },
  '.cm-gutters': { backgroundColor: 'var(--papier)', color: 'var(--leise)' },
});

const DEUTSCH = EditorState.phrases.of({
  Find: 'Suchen',
  Replace: 'Ersetzen',
  next: 'weiter',
  previous: 'zurück',
  all: 'alle',
  'match case': 'Groß/klein beachten',
  'by word': 'ganze Wörter',
  regexp: 'Regex',
  replace: 'ersetzen',
  'replace all': 'alle ersetzen',
  close: 'schließen',
});

/**
 * CodeMirror verwaltet seinen Text selbst. React gibt nur den Anfang vor und
 * hört auf Änderungen. Tab ist bewusst nicht belegt und verlässt den Editor,
 * sonst säße man mit der Tastatur darin fest.
 */
export default function Editor({ start, onAendern, onStarten, ref }: Props) {
  const ort = useRef<HTMLDivElement>(null);
  const ansicht = useRef<EditorView>(null);
  // Der Editor wird nur einmal gebaut und braucht trotzdem die aktuellen Funktionen.
  const rufe = useRef({ onAendern, onStarten });
  useEffect(() => {
    rufe.current = { onAendern, onStarten };
  });

  useEffect(() => {
    const editor = new EditorView({
      parent: ort.current!,
      doc: start,
      extensions: [
        Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (rufe.current.onStarten(), true) }])),
        basicSetup,
        javascript(),
        syntaxHighlighting(FARBEN),
        AUSSEHEN,
        DEUTSCH,
        EditorView.contentAttributes.of({ 'aria-label': 'JavaScript-Code' }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) rufe.current.onAendern(u.state.doc.toString());
        }),
      ],
    });
    ansicht.current = editor;
    return () => editor.destroy();
    // `start` gilt nur beim Bauen. Ein anderer Text kommt über einen neuen key.
  }, []);

  useImperativeHandle(ref, () => ({
    ersetze: (code) => {
      const v = ansicht.current;
      v?.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: code } });
      v?.focus();
    },
  }));

  return <div ref={ort} className="editor" />;
}
