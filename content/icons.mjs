// Line icons on a 16px box. The first group is live in mint-v3; the second was drawn for Vertex.
export const live = {
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>',
  plus: '<path d="M8 3.5v9M3.5 8h9"/>',
  'chevron-down': '<path d="M4 6l4 4 4-4"/>',
  'chevron-right': '<path d="M6 4l4 4-4 4"/>',
  'chevron-left': '<path d="M10 3.5L5.5 8l4.5 4.5"/>',
  'chevrons-updown': '<path d="M5 6.5l3-3 3 3M5 9.5l3 3 3-3"/>',
  'arrow-right': '<path d="M3 8h10M9 4l4 4-4 4"/>',
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>',
  download: '<path d="M8 3v8M4.5 7.5 8 11l3.5-3.5M3 13h10"/>',
  refresh: '<path d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1"/><path d="M13.5 2.5v3h-3"/>',
  cube: '<path d="M8 1.75 13.5 4.9v6.2L8 14.25 2.5 11.1V4.9z"/><path d="M2.5 4.9 8 8l5.5-3.1M8 8v6.25"/>',
  compass: '<circle cx="8" cy="8" r="6.25"/><path d="m10.6 5.4-1.5 3.7-3.7 1.5 1.5-3.7z"/>',
  book: '<path d="M2.5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 0-1.5-1.5h-4zM13.5 3.5h-4A1.5 1.5 0 0 0 8 5v8a1.5 1.5 0 0 1 1.5-1.5h4z"/>',
  code: '<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3l-2 10"/>',
  compare: '<rect x="1.75" y="3" width="5.5" height="10" rx="1"/><rect x="8.75" y="3" width="5.5" height="10" rx="1"/>',
  file: '<path d="M4 1.75h5.5L12.5 4.75v9.5H4z"/><path d="M9.25 1.75v3.25h3.25M6 8h4.5M6 10.5h3"/>',
  image: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><circle cx="6" cy="6.75" r="1.25"/><path d="M14 10.5l-3.5-3.5L4 13"/>',
  tag: '<path d="M8.5 1.75H14v5.5L7.25 14 2 8.75z"/><circle cx="11" cy="4.75" r=".9"/>',
  spark: '<path d="M8 2v3M8 11v3M2 8h3M11 8h3M4 4l1.5 1.5M10.5 10.5L12 12M12 4l-1.5 1.5M5.5 10.5L4 12"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
  user: '<circle cx="8" cy="5.5" r="2.75"/><path d="M2.75 13.5c.8-2.4 2.8-3.75 5.25-3.75s4.45 1.35 5.25 3.75"/>',
  'sign-out': '<path d="M6 2.75H3.75a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1H6M10.5 11l3-3-3-3M13.25 8H6.5"/>',
};
export const added = {
  copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5v-3h-8v8h3"/>',
  menu: '<path d="M2.5 5h11M2.5 11h11"/>',
  info: '<circle cx="8" cy="8" r="6.25"/><path d="M8 7.25v4M8 4.5v1.25"/>',
  alert: '<path d="M8 2 14.25 13.25H1.75z"/><path d="M8 6.25v3.5M8 10.75V12"/>',
  trash: '<path d="M2.5 4.25h11M6 4.25V2.5h4v1.75M4 4.25l.75 9.25h6.5L12 4.25M6.75 7v4M9.25 7v4"/>',
  edit: '<path d="m10.5 2.75 2.75 2.75-7.5 7.5-3.5.75.75-3.5z"/><path d="m9 4.25 2.75 2.75"/>',
  share: '<path d="M8 10V2.25M5 5.25l3-3 3 3M3 8.5v5h10v-5"/>',
  external: '<path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M11.5 9.5v4h-9v-9h4"/>',
  more: '<path d="M3 8h1M7.5 8h1M12 8h1" stroke-width="2"/>',
};
export const icons = { ...live, ...added };
export const i = (name) => `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true">${icons[name] ?? (() => { throw new Error('No icon ' + name); })()}</svg>`;
