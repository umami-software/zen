import { mergeProps as merge, renderElement } from '@ui-sdk/react/primitive';
import type { ComponentPropsWithRef, JSX, ReactElement, Ref } from 'react';

export type RenderProp<P = Record<string, unknown>, S = Record<string, unknown>> =
  | ReactElement
  | ((props: P, state: S) => ReactElement);

type Tag = keyof JSX.IntrinsicElements;
type Props = Record<string, any>;

export function mergeProps<T extends Tag = 'div'>(
  ...sources: (Props | undefined | null | ((props: Props) => Props))[]
): ComponentPropsWithRef<T> {
  let result: Props = {};
  for (const source of sources) {
    if (source) result = typeof source === 'function' ? source(result) : merge(result, source);
  }
  return result as ComponentPropsWithRef<T>;
}

export namespace useRender {
  export type ComponentProps<T extends Tag> = ComponentPropsWithRef<T> & {
    render?: RenderProp<Props, Props>;
  };
}

export function useRender({
  defaultTagName = 'div',
  props,
  render,
  state = {},
  ref,
}: {
  defaultTagName?: Tag;
  props?: Props;
  render?: RenderProp<Props, Props>;
  state?: Props;
  ref?: Ref<HTMLElement> | Array<Ref<HTMLElement> | undefined>;
}) {
  const attributes: Props = {};
  for (const [name, value] of Object.entries(state)) {
    if (value == null || value === false) continue;
    const key = name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
    attributes[`data-${key}`] = value === true ? '' : value;
  }
  const refs = Array.isArray(ref) ? ref : [ref];
  return renderElement(
    defaultTagName,
    merge(
      defaultTagName === 'button' ? { type: 'button' } : {},
      attributes,
      props ?? {},
      ...refs.map(ref => ({ ref })),
    ),
    render,
    state,
  );
}

export function resolveRender<P extends Record<string, unknown>, S extends Record<string, unknown>>(
  render: RenderProp<P, S> | undefined,
  props: P,
  defaultElement: ReactElement,
  state?: S,
): ReactElement {
  if (!render) return defaultElement;
  if (typeof render === 'function') return render(props, state ?? ({} as S));
  return renderElement('div', props, render, state);
}
