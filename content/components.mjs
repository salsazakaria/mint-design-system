import { i } from './icons.mjs';
const px = '<span class="pixels" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>';
const row = { layout: 'row' };
const narrow = { layout: 'narrow' };

/* live: the class is on mint-v3 today. Anything else is new and says so on its page. */
export default [
{ slug: 'accordion', title: 'Accordion', lead: 'Show one answer at a time.', live: '.faq',
  tile: `<div style="width:220px"><div class="faq" style="display:block"><div style="display:flex;justify-content:space-between;padding:12px 0;color:#fff">What does it export?<span class="faq-icon"></span></div></div><div class="faq" style="display:block"><div style="display:flex;justify-content:space-between;padding:12px 0;color:#fff">Do Credits expire?<span class="faq-icon"></span></div></div></div>`,
  sections: [
    { h: 'Default', p: 'A native <code>details</code> element, so it opens without JavaScript and the browser can find text inside closed answers.', ex: `<details class="faq" open>
  <summary>Do Credits expire?<span class="faq-icon" aria-hidden="true"></span></summary>
  <p class="faq-body">No. Credits from a pack stay on your account until you use them.</p>
</details>
<details class="faq">
  <summary>Which format do I get?<span class="faq-icon" aria-hidden="true"></span></summary>
  <p class="faq-body">A binary glTF file (.glb), measured in meters.</p>
</details>` },
    { h: 'One open at a time', p: 'Give every item in the group the same <code>name</code>. Opening one closes the others.', ex: `<details class="faq" name="parts" open>
  <summary>Topology<span class="faq-icon" aria-hidden="true"></span></summary>
  <p class="faq-body">Clean quads with edge loops you can edit.</p>
</details>
<details class="faq" name="parts">
  <summary>Scale<span class="faq-icon" aria-hidden="true"></span></summary>
  <p class="faq-body">Real dimensions, so a chair is chair-sized.</p>
</details>
<details class="faq" name="parts">
  <summary>Parts<span class="faq-icon" aria-hidden="true"></span></summary>
  <p class="faq-body">Every part is separate and named.</p>
</details>` } ],
  dos: ['Write the summary as the question someone would ask.', 'Answer in the first sentence.'], donts: ['Hide a price, a limit or a warning inside a closed item.', 'Nest an accordion in an accordion.'] },

{ slug: 'avatar', title: 'Avatar', lead: 'Show who owns a model or an account.', isNew: true,
  tile: `<span class="avatar-stack"><span class="avatar avatar-lg">SZ</span><span class="avatar avatar-lg">MG</span><span class="avatar avatar-lg">+3</span></span>`,
  sections: [
    { h: 'Sizes', p: '24px in tables and menus, 32px in the sidebar, 48px on account pages.', opts: row, ex: `<span class="avatar avatar-sm" role="img" aria-label="Salsa Zakaria">SZ</span>
<span class="avatar" role="img" aria-label="Salsa Zakaria">SZ</span>
<span class="avatar avatar-lg" role="img" aria-label="Salsa Zakaria">SZ</span>` },
    { h: 'Image', p: 'Put an <code>img</code> inside. Use an empty <code>alt</code> when the name sits next to it.', opts: row, ex: `<span class="avatar avatar-lg"><img src="/brand/mint-mark-white.svg" alt=""></span>
<span style="color:#fff">Mint Lab</span>` },
    { h: 'Group', p: 'Overlap by 8px and end with a count after three.', opts: row, ex: `<span class="avatar-stack" role="img" aria-label="Shared with 5 people">
  <span class="avatar">SZ</span>
  <span class="avatar">MG</span>
  <span class="avatar">+3</span>
</span>` } ],
  dos: ['Fall back to two initials when there is no image.'], donts: ['Color avatars by person. The product stays black and white.'] },

{ slug: 'badge', title: 'Badge', lead: 'Label a plan, a tier or a category.', live: '.price-tag, .plib-tag',
  tile: `<span class="price-tag">High detail</span><span class="price-tag price-tag-solid">New</span><span class="plib-tag">Game props</span>`,
  sections: [
    { h: 'Status badge', p: 'Mono capitals for a short fact about the thing beside it. Use the solid version once per view.', opts: row, ex: `<span class="price-tag">Most popular</span>
<span class="price-tag">High detail</span>
<span class="price-tag price-tag-solid">New</span>` },
    { h: 'Category tag', p: 'Sentence case, for sorting content into topics.', opts: row, ex: `<span class="plib-tag">Game props</span>
<span class="plib-tag">3D printing</span>
<span class="plib-tag">Architecture</span>` } ],
  dos: ['Keep it to one or two words.'], donts: ['Make a badge clickable. That is a chip.', 'Use a badge for live status. That is the live dot.'] },

{ slug: 'build-steps', title: 'Build steps', lead: 'Show progress through a long job.', live: '.build-step',
  tile: `<ol class="build-steps"><li class="build-step" data-status="done">Blocking out shape</li><li class="build-step" data-status="active">Cleaning topology</li><li class="build-step" data-status="todo">Naming parts</li></ol>`,
  sections: [
    { h: 'Default', p: 'Set <code>data-status</code> to <code>done</code>, <code>active</code> or <code>todo</code>. Only one step is active at a time.', opts: narrow, ex: `<ol class="build-steps">
  <li class="build-step" data-status="done">Blocking out the shape</li>
  <li class="build-step" data-status="done">Modeling parts</li>
  <li class="build-step" data-status="active" aria-current="step">Cleaning topology</li>
  <li class="build-step" data-status="todo">Applying materials</li>
  <li class="build-step" data-status="todo">Exporting GLB</li>
</ol>` } ],
  dos: ['Name the real work being done.', 'Say how long it usually takes near the list.'], donts: ['Use it for forms. This is for work Mint does, not the person.'] },

{ slug: 'button', title: 'Button', lead: 'Trigger an action.', live: '.btn',
  tile: `<span class="btn btn-primary">Build</span><span class="btn btn-secondary">Sign in</span>`,
  sections: [
    { h: 'Types', p: 'Primary is the one thing the page wants you to do. Everything else is secondary, and ghost is for quiet actions in toolbars. Ghost is new in Vertex.', opts: row, ex: `<button class="btn btn-primary" type="button">Build free</button>
<button class="btn btn-secondary" type="button">See pricing</button>
<button class="btn btn-ghost" type="button">Cancel</button>` },
    { h: 'Sizes', p: 'Small is 32px, default 40px and large 48px. Large pairs with the prompt field.', opts: row, ex: `<button class="btn btn-primary btn-sm" type="button">Small</button>
<button class="btn btn-primary" type="button">Default</button>
<button class="btn btn-primary btn-lg" type="button">Large</button>` },
    { h: 'With an icon', p: 'Put the icon before the label when it names the action, and after it when it points onward.', opts: row, ex: `<button class="btn btn-secondary" type="button">${i('download')}Download GLB</button>
<button class="btn btn-primary" type="button">Continue${i('chevron-right')}</button>` },
    { h: 'Icon only', p: 'Always add an <code>aria-label</code>, and a tooltip if the icon is not obvious.', opts: row, ex: `<button class="btn btn-secondary btn-icon btn-sm" type="button" aria-label="Copy link">${i('copy')}</button>
<button class="btn btn-secondary btn-icon" type="button" aria-label="Share model">${i('share')}</button>
<button class="btn btn-secondary btn-icon btn-lg" type="button" aria-label="Attach photo">${i('plus')}</button>` },
    { h: 'Loading', p: 'Set <code>aria-busy</code>, add the pixel loader and change the label to what is happening.', opts: row, ex: `<button class="btn btn-primary" type="button" aria-busy="true">${px}Building</button>
<button class="btn btn-secondary" type="button" aria-busy="true">${px}Uploading</button>` },
    { h: 'Disabled', p: 'Use it only when the reason is visible nearby. If it is not, keep the button active and explain after the click.', opts: row, ex: `<button class="btn btn-primary" type="button" disabled>Build free</button>
<button class="btn btn-secondary" type="button" disabled>See pricing</button>` },
    { h: 'Link', p: 'When it goes to another page, use an <code>a</code> with the same classes.', opts: row, ex: `<a class="btn btn-secondary" href="https://docs.mint.gg">Read the docs</a>` } ],
  dos: ['Use one primary button per view.', 'Start with a verb and stop at three words: “Build free”, “Sign in”.', 'Keep the same verb through the flow, so “Publish” ends in “Published”.'],
  donts: ['Make a button red. Mint red belongs to the logo.', 'Use “Submit”, “OK” or “Click here”.'] },

{ slug: 'card', title: 'Card', lead: 'Group related content in a hairline grid.', live: '.corner-card',
  tile: `<div class="card-grid" style="width:220px;grid-template-columns:1fr 1fr"><div class="corner-card is-demo" style="padding:18px"><span class="card-title" style="font-size:15px">Robotics</span></div><div class="corner-card" style="padding:18px"><span class="card-title" style="font-size:15px">Games</span></div></div>`,
  sections: [
    { h: 'Grid', p: 'Cards share their borders, so the grid reads as one sheet. White brackets slide to the corners on hover.', opts: { layout: 'flush' }, ex: `<div class="card-grid">
  <article class="corner-card">
    <h3 class="card-title">Robotics</h3>
    <p>Simulation-ready parts at true scale.</p>
  </article>
  <article class="corner-card">
    <h3 class="card-title">Games and XR</h3>
    <p>Clean topology for Unity and Unreal.</p>
  </article>
  <article class="corner-card">
    <h3 class="card-title">Architecture</h3>
    <p>Furniture and fixtures in meters.</p>
  </article>
</div>` },
    { h: 'With a pixel icon', p: 'Add <code>kind-card</code> so the icon brightens when the card is hovered. Needs <code>dot-icons.js</code>.', opts: { layout: 'flush' }, ex: `<div class="card-grid">
  <article class="corner-card kind-card">
    <div data-dot-icon="models" style="max-width:200px;margin-bottom:24px" aria-hidden="true"></div>
    <h3 class="card-title">3D models</h3>
    <p>One object, ready to use.</p>
  </article>
  <article class="corner-card kind-card">
    <div data-dot-icon="worlds" style="max-width:200px;margin-bottom:24px" aria-hidden="true"></div>
    <h3 class="card-title">Worlds</h3>
    <p>A whole scene to walk through.</p>
  </article>
</div>` } ],
  dos: ['Keep one idea per card.', 'Let the last row stay partly empty.'], donts: ['Add shadows or gaps between cards. The hairline does the work.', 'Put a card inside a card.'] },

{ slug: 'checkbox', title: 'Checkbox', lead: 'Turn options on, one by one.', isNew: true,
  tile: `<span class="check"><input type="checkbox" checked tabindex="-1">Clean topology</span><span class="check"><input type="checkbox" tabindex="-1">Real scale</span>`, tileLayout: 'stack',
  sections: [
    { h: 'Default', p: 'The one square control. The check is drawn in pixels, like the mark.', opts: { layout: 'stack' }, ex: `<label class="check"><input type="checkbox" checked>Separate parts</label>
<label class="check"><input type="checkbox">Include textures</label>` },
    { h: 'Mixed', p: 'Use on a “select all” when only some are on. Add <code>data-indeterminate</code>.', opts: { layout: 'stack' }, ex: `<label class="check"><input type="checkbox" data-indeterminate>All formats</label>` },
    { h: 'Disabled', opts: { layout: 'stack' }, ex: `<label class="check"><input type="checkbox" checked disabled>GLB, always included</label>
<label class="check"><input type="checkbox" disabled>USDZ</label>` } ],
  dos: ['Write labels so that checked means yes.'], donts: ['Use a checkbox for something that applies right away. That is a switch.'] },

{ slug: 'chip', title: 'Chip', lead: 'Offer a one-click starting point.', live: '.prompt-chip',
  tile: `<span class="prompt-chip">Modern house</span><span class="prompt-chip">Low-poly tree</span>`,
  sections: [
    { h: 'Prompt chips', p: 'Each chip fills the prompt and starts. Put them right under the field.', opts: row, ex: `<button class="prompt-chip" type="button">Realistic sports car</button>
<button class="prompt-chip" type="button">Cartoon character</button>
<button class="prompt-chip" type="button">Modern house</button>
<button class="prompt-chip" type="button">Low-poly tree</button>` },
    { h: 'Filter chips', p: 'Set <code>aria-pressed</code> when a chip stays on.', opts: row, ex: `<button class="prompt-chip" type="button" aria-pressed="true">CC0</button>
<button class="prompt-chip" type="button" aria-pressed="false">Rigged</button>
<button class="prompt-chip" type="button" aria-pressed="false">Under 10k tris</button>` } ],
  dos: ['Use three to five real examples.'], donts: ['Use chips as the only way forward. Keep the field beside them.'] },

{ slug: 'composer', title: 'Composer', lead: 'Write a long prompt and attach references.', live: '.composer',
  tile: `<div class="composer" style="width:240px"><div style="padding:14px 16px 20px;text-align:left">Describe your model</div><div style="display:flex;justify-content:flex-end;padding:0 10px 10px"><span class="btn btn-primary btn-sm">Build</span></div></div>`,
  sections: [
    { h: 'Default', p: 'The 20px radius is used only here. The border brightens when anything inside has focus.', ex: `<form class="composer" onsubmit="return false">
  <label class="sr-only" for="c1">Describe your model</label>
  <textarea id="c1" rows="3" placeholder="Describe the model, or attach a photo"></textarea>
  <div class="composer-bar">
    <div class="composer-tools">
      <button class="composer-tool" type="button">${i('image')}Upload photo</button>
      <button class="composer-tool" type="button">${i('book')}Prompts</button>
    </div>
    <button class="btn btn-primary" type="submit">Build${i('chevron-right')}</button>
  </div>
</form>` } ],
  dos: ['Keep the field open to a second line, so people write more.', 'Show the Credit cost before the build starts.'], donts: ['Place two composers on one page.', 'Use it for a short answer. That is the prompt field.'] },

{ slug: 'dialog', title: 'Dialog', lead: 'Ask for one decision before going on.', live: '.signin',
  liveNote: 'On mint-v3 this is the sign-in dialog, <code>.signin</code>. Vertex makes it reusable as <code>.dialog</code>.',
  tile: `<div class="dialog" style="position:static;width:230px;padding:20px;text-align:left"><div style="color:#fff;font-size:18px;letter-spacing:-.04em">Delete this model?</div><div style="display:flex;justify-content:flex-end;gap:6px;margin-top:16px"><span class="btn btn-secondary btn-sm">Keep</span><span class="btn btn-primary btn-sm">Delete</span></div></div>`,
  sections: [
    { h: 'Confirm', p: 'A native <code>dialog</code>: focus stays inside, Escape closes it and focus goes back to the button. Open it with <code>data-dialog-open</code>.', opts: row, ex: `<button class="btn btn-secondary" type="button" data-dialog-open="delete-model">Delete model</button>

<dialog class="dialog" id="delete-model" aria-labelledby="delete-title">
  <h2 class="dialog-title" id="delete-title">Delete lounge-chair.glb?</h2>
  <p>It will be removed from My assets for everyone it is shared with. This can’t be undone.</p>
  <div class="dialog-actions">
    <button class="btn btn-secondary" type="button" data-dialog-close autofocus>Keep model</button>
    <button class="btn btn-primary" type="button" data-dialog-close data-toast="Model deleted">Delete model</button>
  </div>
</dialog>` },
    { h: 'With a form', p: 'Keep it to one or two fields. Anything longer deserves a page.', opts: row, ex: `<button class="btn btn-secondary" type="button" data-dialog-open="rename">Rename</button>

<dialog class="dialog" id="rename" aria-labelledby="rename-title">
  <button class="dialog-close" type="button" data-dialog-close aria-label="Close">${i('close')}</button>
  <h2 class="dialog-title" id="rename-title">Rename model</h2>
  <form method="dialog">
    <div class="field dialog-body">
      <label for="model-name">Name</label>
      <input class="input" id="model-name" value="lounge-chair" autofocus>
    </div>
    <div class="dialog-actions"><button class="btn btn-primary" data-toast="Model renamed">Save name</button></div>
  </form>
</dialog>` } ],
  dos: ['Put the question in the title and the verb on the button.', 'Focus the safe choice when something is being deleted.'], donts: ['Open a dialog the person did not ask for.', 'Stack one dialog on another.'] },

{ slug: 'empty-state', title: 'Empty state', lead: 'Turn a blank screen into a first step.', live: 'dashboard.html',
  tile: `<div data-dot-icon="models" style="width:150px"></div>`,
  sections: [
    { h: 'Default', p: 'A pixel icon, what will appear here, and the action that fills it. Needs <code>dot-icons.js</code>.', ex: `<section class="empty">
  <div data-dot-icon="models" aria-hidden="true"></div>
  <h3 class="empty-title">No models yet</h3>
  <p>Models you create in your browser or with your agent will appear here.</p>
  <div class="empty-actions">
    <button class="btn btn-primary" type="button">Create a 3D model</button>
    <button class="btn btn-secondary" type="button">Connect your agent</button>
  </div>
</section>` },
    { h: 'No results', p: 'Repeat what was searched and offer a way out. Skip the icon.', ex: `<section class="empty">
  <h3 class="empty-title">Nothing for “steam engine”</h3>
  <p>Try a shorter word, or build it yourself.</p>
  <div class="empty-actions"><button class="btn btn-secondary" type="button">Clear search</button></div>
</section>` } ],
  dos: ['Say what belongs here, then how to get it.'], donts: ['Joke about the emptiness.', 'Show an empty table with only headers.'] },

{ slug: 'input', title: 'Input', lead: 'Collect a line or a paragraph.', live: '.prompt-input',
  liveNote: 'The prompt field is live as <code>.prompt-input</code>. The boxed <code>.input</code> is the sign-in email field, made reusable.',
  tile: `<div class="prompt" style="width:230px"><span class="prompt-plus">${i('plus')}</span><div class="prompt-input" style="display:flex;align-items:center;color:var(--color-muted)">Describe a model</div></div>`,
  sections: [
    { h: 'Field', p: 'A label above, help below. The hint is tied to the field with <code>aria-describedby</code>.', opts: narrow, ex: `<div class="field">
  <label for="f1">Model name</label>
  <input class="input" id="f1" placeholder="lounge-chair" aria-describedby="f1-hint">
  <p class="field-hint" id="f1-hint">Used as the file name when you export.</p>
</div>` },
    { h: 'Error', p: 'Say what is wrong and how to fix it, next to the field. This soft red is for field errors only.', opts: narrow, ex: `<div class="field">
  <label for="f2">Email address</label>
  <input class="input" id="f2" type="email" value="salsa@" aria-invalid="true" aria-describedby="f2-err">
  <p class="field-error" id="f2-err">${i('alert')}Add the part after the @, like mint.gg.</p>
</div>` },
    { h: 'Multiline', opts: narrow, ex: `<div class="field">
  <label for="f3">Notes for the modeler</label>
  <textarea class="input" id="f3" placeholder="Walnut frame, leather seat, 78 cm tall"></textarea>
</div>` },
    { h: 'Prompt field', p: 'The pill-shaped field from the home page. Pair it with a large primary button.', ex: `<form style="display:flex;gap:8px" onsubmit="return false">
  <div class="prompt" style="flex:1">
    <button class="prompt-plus" type="button" aria-label="Attach a photo">${i('plus')}</button>
    <label class="sr-only" for="f4">Describe a 3D model</label>
    <input class="prompt-input" id="f4" placeholder="Describe any 3D model">
  </div>
  <button class="btn btn-primary btn-lg">Build</button>
</form>` },
    { h: 'Disabled', opts: narrow, ex: `<div class="field">
  <label for="f5">API key name</label>
  <input class="input" id="f5" value="production" disabled>
</div>` } ],
  dos: ['Keep the label visible while typing.', 'Check the value when the person leaves the field, not on every key.'], donts: ['Use placeholder text as the label.', 'Mark an error with color alone.'] },

{ slug: 'link', title: 'Link', lead: 'Go somewhere else.', live: '.link-arrow, .link-under',
  tile: `<span class="link-arrow"><span class="ring">${i('arrow-right')}</span>Browse all models</span>`,
  sections: [
    { h: 'In text', p: 'Underlined, so it is findable without color.', ex: `<p>Mint exports binary glTF. Read the <a class="link-under" href="https://docs.mint.gg">export guide</a> for the details.</p>` },
    { h: 'With an arrow', p: 'For one onward step at the end of a section. The ring fills on hover.', opts: row, ex: `<a class="link-arrow" href="https://mint.gg/free-3d-models"><span class="ring">${i('arrow-right')}</span>Browse free models</a>` } ],
  dos: ['Name the destination in the link text.'], donts: ['Color links. White and an underline are enough.', 'Use a link for an action. That is a button.'] },

{ slug: 'live-dot', title: 'Live dot', lead: 'Signal that something is on right now.', live: '.dot-live',
  tile: `<span style="display:inline-flex;align-items:center;gap:10px;color:#fff"><span class="dot-live"></span>Add Mint to your agent</span>`,
  sections: [
    { h: 'Default', p: 'The only red in the interface outside the logo. Use it once per page.', opts: row, ex: `<span style="display:inline-flex;align-items:center;gap:10px;color:#fff">
  <span class="dot-live" aria-hidden="true"></span>MCP server online
</span>` } ],
  dos: ['Always put words beside it.'], donts: ['Use it for errors, unread counts or recording.', 'Show two at once.'] },

{ slug: 'loading', title: 'Loading', lead: 'Fill a short wait.', isNew: true,
  tile: `<span style="color:#fff;transform:scale(1.8)">${px}</span>`,
  sections: [
    { h: 'Pixel loader', p: 'Nine squares lighting in a diagonal sweep. Takes the text color. For waits of one to ten seconds.', opts: row, ex: `<span role="status" style="display:inline-flex;align-items:center;gap:12px;color:#fff">
  ${px}Loading models
</span>` },
    { h: 'Skeleton', p: 'A dithered block the size of what is coming. Mark the area <code>aria-busy</code>.', opts: narrow, ex: `<div aria-busy="true" style="display:grid;gap:12px">
  <span class="skeleton" style="height:160px"></span>
  <span class="skeleton" style="width:70%"></span>
  <span class="skeleton" style="width:40%"></span>
</div>` } ],
  dos: ['Show nothing for the first 300ms.', 'Switch to build steps when a job takes longer than ten seconds.'], donts: ['Show a skeleton and a loader together.'] },

{ slug: 'menu', title: 'Menu', lead: 'List actions behind one button.', live: '.dash-pop, .dash-mitem',
  tile: `<div class="dash-pop" style="position:static;min-width:190px"><span class="dash-mitem">${i('download')}Download</span><span class="dash-mitem">${i('edit')}Rename</span><span class="dash-mitem">${i('trash')}Delete</span></div>`,
  sections: [
    { h: 'Default', p: 'Wrap it in <code>data-menu</code> and the script handles arrow keys, Escape and clicks outside.', opts: { layout: 'row', tall: true }, ex: `<div class="menu" data-menu>
  <button class="btn btn-secondary" type="button" aria-haspopup="menu" aria-expanded="false">Model actions${i('chevron-down')}</button>
  <div class="dash-pop" role="menu" data-open="false">
    <button class="dash-mitem" role="menuitem" type="button">${i('download')}Download GLB<span class="dash-mitem-note">2.4 MB</span></button>
    <button class="dash-mitem" role="menuitem" type="button">${i('share')}Share</button>
    <button class="dash-mitem" role="menuitem" type="button">${i('edit')}Rename</button>
    <div class="menu-sep" role="separator"></div>
    <button class="dash-mitem" role="menuitem" type="button">${i('trash')}Delete</button>
  </div>
</div>` } ],
  dos: ['Put the most used action first.', 'Separate anything that deletes.'], donts: ['Hide the main action of the page in a menu.', 'Nest menus.'] },

{ slug: 'meter', title: 'Meter', lead: 'Show how much is left.', live: '.dash-meter',
  tile: `<div style="width:200px"><div class="dash-meter" style="--fill:.62"></div></div>`,
  sections: [
    { h: 'Credits', p: 'Set <code>--fill</code> from 0 to 1. Add the same value to <code>aria-valuenow</code>, and write the number out.', opts: narrow, ex: `<div>
  <p style="display:flex;justify-content:space-between;margin-bottom:12px"><span id="m1" style="color:#fff">Credits</span><span>3,100 of 5,000</span></p>
  <div class="dash-meter" role="meter" aria-labelledby="m1" aria-valuemin="0" aria-valuemax="5000" aria-valuenow="3100" style="--fill:.62"></div>
</div>` } ],
  dos: ['Show the exact number with the bar.'], donts: ['Turn it red when it runs low. Say what to do instead.', 'Use it for a running job. Those are build steps.'] },

{ slug: 'note', title: 'Note', lead: 'Point out something people would miss.', isNew: true,
  tile: `<div class="note" style="width:230px;text-align:left">${i('info')}<span>Credits never expire.</span></div>`,
  sections: [
    { h: 'Info', ex: `<div class="note">${i('info')}<p><strong>Builds take about 5 minutes.</strong> You can close this page and come back.</p></div>` },
    { h: 'Warning', p: 'Same look with a different icon. The words carry the weight.', ex: `<div class="note" role="alert">${i('alert')}<p><strong>This model is over 256 MiB.</strong> Lower the texture size to export it.</p></div>` },
    { h: 'Locked', p: 'A dashed border means there is something here you can unlock.', ex: `<div class="note note-dashed">${i('lock')}<p><strong>600 Premium prompts.</strong> Included in every plan.</p></div>` } ],
  dos: ['Lead with the fact, then the next step.'], donts: ['Put more than one on a screen.'] },

{ slug: 'radio', title: 'Radio', lead: 'Pick exactly one.', isNew: true,
  tile: `<span class="check"><input type="radio" checked tabindex="-1">Medium</span><span class="check"><input type="radio" tabindex="-1">High</span>`, tileLayout: 'stack',
  sections: [
    { h: 'Default', p: 'Group with a <code>fieldset</code> and give it a <code>legend</code>.', opts: { layout: 'stack' }, ex: `<fieldset>
  <legend class="field-label" style="margin-bottom:12px">Quality</legend>
  <div style="display:grid;gap:12px;justify-items:start">
    <label class="check"><input type="radio" name="q" checked>Low, up to 2,000 Credits</label>
    <label class="check"><input type="radio" name="q">Medium</label>
    <label class="check"><input type="radio" name="q">High</label>
  </div>
</fieldset>` } ],
  dos: ['Preselect the safest choice.'], donts: ['Use more than five. That is a select.'] },

{ slug: 'segmented-control', title: 'Segmented control', lead: 'Switch between two or three views.', live: '.seg',
  tile: `<span class="seg seg-sm"><span class="seg-btn" style="background:var(--color-line-control);color:#fff">Annual</span><span class="seg-btn">Monthly</span></span>`,
  sections: [
    { h: 'Default', p: 'The thumb slides to the selected option. The script measures it, so labels can be any length.', opts: row, ex: `<div class="seg" role="tablist" aria-label="Pricing view">
  <span class="seg-thumb" aria-hidden="true"></span>
  <button class="seg-btn" role="tab" type="button" aria-selected="true">Plans</button>
  <button class="seg-btn" role="tab" type="button" aria-selected="false">Packs</button>
</div>` },
    { h: 'Small, with a note', opts: row, ex: `<div class="seg seg-sm" role="tablist" aria-label="Billing">
  <span class="seg-thumb" aria-hidden="true"></span>
  <button class="seg-btn" role="tab" type="button" aria-selected="true">Annual <span class="seg-note">-25%</span></button>
  <button class="seg-btn" role="tab" type="button" aria-selected="false">Monthly</button>
</div>` } ],
  dos: ['Use it when both options show the same kind of thing.'], donts: ['Go past three options. Those are tabs.', 'Use it as an on and off control. That is a switch.'] },

{ slug: 'select', title: 'Select', lead: 'Choose one from a long list.', live: '.lib-select',
  tile: `<div class="lib-select" style="width:200px"><div class="input" style="display:flex;align-items:center">Blender</div></div>`,
  sections: [
    { h: 'Default', p: 'The native <code>select</code>, so phones show their own picker.', opts: narrow, ex: `<div class="field">
  <label for="s1">Export for</label>
  <div class="lib-select">
    <select id="s1">
      <option>Blender</option>
      <option>Unity</option>
      <option>Unreal Engine</option>
      <option>3D printing</option>
    </select>
  </div>
</div>` },
    { h: 'Disabled', opts: narrow, ex: `<div class="field">
  <label for="s2">Texture size</label>
  <div class="lib-select"><select id="s2" disabled><option>2048 px</option></select></div>
</div>` } ],
  dos: ['Order options by use, or alphabetically past ten.'], donts: ['Use it for two or three options. Show them as radios.'] },

{ slug: 'sidebar-item', title: 'Sidebar item', lead: 'Move between sections of the dashboard.', live: '.dash-nav-item',
  tile: `<div style="width:200px"><span class="dash-nav-item" aria-current="page">${i('cube')}Models<span class="lib-count">12</span></span><span class="dash-nav-item">${i('compass')}Worlds</span></div>`,
  sections: [
    { h: 'Default', p: 'Mark the open section with <code>aria-current="page"</code>. The count is optional.', opts: narrow, ex: `<nav aria-label="My assets">
  <a class="dash-nav-item" href="#models" aria-current="page">${i('cube')}Models<span class="lib-count">12</span></a>
  <a class="dash-nav-item" href="#worlds">${i('compass')}Worlds<span class="lib-count">3</span></a>
  <a class="dash-nav-item" href="#images">${i('image')}Images</a>
</nav>` } ],
  dos: ['Use one plain noun per item.'], donts: ['Leave out the label. When the sidebar collapses, show it as a tooltip.'] },

{ slug: 'switch', title: 'Switch', lead: 'Turn a setting on right away.', isNew: true,
  tile: `<span class="switch"><input type="checkbox" role="switch" checked tabindex="-1"></span><span class="switch"><input type="checkbox" role="switch" tabindex="-1"></span>`,
  sections: [
    { h: 'Default', opts: { layout: 'stack' }, ex: `<label class="switch"><input type="checkbox" role="switch" checked>Email me when a build finishes</label>
<label class="switch"><input type="checkbox" role="switch">Share new models with my team</label>` },
    { h: 'Disabled', opts: { layout: 'stack' }, ex: `<label class="switch"><input type="checkbox" role="switch" disabled>Private library, on paid plans</label>` } ],
  dos: ['Save the change as soon as it flips.', 'Label what happens when it is on.'], donts: ['Put a switch in a form with a save button. That is a checkbox.'] },

{ slug: 'table', title: 'Table', lead: 'Compare rows of facts.', live: '.lib-table',
  tile: `<table class="lib-table" style="width:220px"><tbody><tr><th scope="row">chair.glb</th><td class="num">25,288</td></tr><tr><th scope="row">lamp.glb</th><td class="num">8,140</td></tr><tr><th scope="row">desk.glb</th><td class="num">12,902</td></tr></tbody></table>`,
  sections: [
    { h: 'Default', p: 'Hairlines between rows, no stripes. Numbers use Geist Mono and align right with <code>num</code>. The wrapper scrolls sideways on phones.', ex: `<div class="table-wrap" tabindex="0" role="region" aria-label="Models">
  <table class="lib-table">
    <thead><tr><th scope="col">Model</th><th scope="col">Quality</th><th scope="col" class="num">Triangles</th><th scope="col" class="num">Size</th></tr></thead>
    <tbody>
      <tr><th scope="row">lounge-chair.glb</th><td>Medium</td><td class="num">25,288</td><td class="num">2.4 MB</td></tr>
      <tr><th scope="row">vintage-camera.glb</th><td>High</td><td class="num">118,402</td><td class="num">11.8 MB</td></tr>
      <tr><th scope="row">low-poly-tree.glb</th><td>Low</td><td class="num">1,204</td><td class="num">0.2 MB</td></tr>
    </tbody>
  </table>
</div>` } ],
  dos: ['Put the name in the first column as a row header.', 'Keep units consistent down a column.'], donts: ['Center text.', 'Use a table for layout.'] },

{ slug: 'tabs', title: 'Tabs', lead: 'Split one page into parts.', live: '.lib-tab',
  tile: `<span class="lib-tab" aria-selected="true">All</span><span class="lib-tab">Furniture</span><span class="lib-tab">Vehicles</span>`,
  sections: [
    { h: 'With panels', p: 'Point <code>aria-controls</code> at each panel. Left and right arrows move between tabs.', ex: `<div class="lib-tabs" role="tablist" aria-label="Model details">
  <button class="lib-tab" role="tab" type="button" id="t1" aria-controls="p1" aria-selected="true">Overview</button>
  <button class="lib-tab" role="tab" type="button" id="t2" aria-controls="p2" aria-selected="false">Parts<span class="lib-count">14</span></button>
  <button class="lib-tab" role="tab" type="button" id="t3" aria-controls="p3" aria-selected="false">Files</button>
</div>
<div style="padding-top:20px">
  <p id="p1" role="tabpanel" aria-labelledby="t1">A mid-century lounge chair in walnut and leather.</p>
  <p id="p2" role="tabpanel" aria-labelledby="t2" hidden>Frame, seat, back, four legs and seven fixings.</p>
  <p id="p3" role="tabpanel" aria-labelledby="t3" hidden>lounge-chair.glb, 2.4 MB.</p>
</div>` } ],
  dos: ['Keep labels to one or two words.'], donts: ['Use tabs for steps that must be done in order.'] },

{ slug: 'terminal', title: 'Terminal', lead: 'Show what an agent is doing.', live: '.term-line',
  tile: `<div class="terminal" style="width:230px;padding:14px;overflow:hidden;text-align:left"><div class="term-line" data-n="1"><b>Make a lounge chair</b></div><div class="term-line" data-n="2">mint.create_model</div><div class="term-line" data-n="3"><span class="caret"></span></div></div>`,
  sections: [
    { h: 'Default', p: 'White for what people typed and what they got back, muted for the steps between.', ex: `<div class="terminal" tabindex="0" role="region" aria-label="Example agent session">
  <div class="term-line" data-n="1"><b>Make a mid-century lounge chair, walnut and leather</b></div>
  <div class="term-line" data-n="2"><span>mint.create_model  quality <b>low</b>  max_credits <b>2000</b></span></div>
  <div class="term-line" data-n="3"><span>topology ok  scale ok  parts ok</span></div>
  <div class="term-line" data-n="4"><b>lounge-chair.glb saved to My assets</b></div>
  <div class="term-line" data-n="5"><span class="caret" aria-hidden="true"></span></div>
</div>` } ],
  dos: ['Use real commands and real output.'], donts: ['Animate it again after it has played once.'] },

{ slug: 'toast', title: 'Toast', lead: 'Confirm that something worked.', isNew: true,
  tile: `<div class="toast">${i('check')}Link copied</div>`,
  sections: [
    { h: 'Default', p: 'Appears bottom right for four seconds and waits while hovered. Add <code>data-toast</code> to any button, or call it from a script.', opts: row, ex: `<button class="btn btn-secondary" type="button" data-toast="Link copied">Copy link</button>` },
    { h: 'With an action', p: 'Stays for eight seconds so there is time to react. In a script, pass <code>onAction</code> to run the undo.', opts: row, ex: `<button class="btn btn-secondary" type="button" data-toast="Model moved to Archive" data-toast-action="Undo">Archive model</button>` },
    { h: 'From a script', code: `Vertex.toast('Link copied');

Vertex.toast('Model moved to Archive', {
  action: 'Undo',
  onAction: () => restore(model),
});`, lang: 'js' } ],
  dos: ['Use the same verb as the button: “Archive” gives “Archived”.'], donts: ['Use a toast for errors people must act on. Put those next to the problem.', 'Put the only link to something in a toast.'] },

{ slug: 'tooltip', title: 'Tooltip', lead: 'Name an icon or add a short hint.', live: '.setup-tip',
  liveNote: 'On mint-v3 this style is <code>.setup-tip</code>, placed by a script. Vertex adds <code>.tip</code>, which needs only CSS.',
  tile: `<span style="position:relative;display:inline-grid;justify-items:center;gap:10px"><span class="tip-body" style="position:static;opacity:1;visibility:visible;transform:none">Share model</span><span class="btn btn-secondary btn-icon">${i('share')}</span></span>`,
  sections: [
    { h: 'Default', p: 'Shows on hover and on keyboard focus. Escape hides it.', opts: { layout: 'row', tip: true }, ex: `<span class="tip">
  <button class="btn btn-secondary btn-icon" type="button" aria-labelledby="tip-share">${i('share')}</button>
  <span class="tip-body" role="tooltip" id="tip-share">Share model</span>
</span>
<span class="tip">
  <button class="btn btn-secondary" type="button" aria-describedby="tip-build">Build</button>
  <span class="tip-body" role="tooltip" id="tip-build">Uses up to 2,000 Credits</span>
</span>` } ],
  dos: ['Keep it under eight words.'], donts: ['Put anything essential in it. Phones have no hover.', 'Put links or buttons inside.'] },
];
