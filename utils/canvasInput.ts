export const shouldZoomWithWheel = (
  requireModifier: boolean,
  modifiers: { ctrlKey: boolean; metaKey: boolean }
) => !requireModifier || modifiers.ctrlKey || modifiers.metaKey;
