import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { GlassButton } from './upstream/glass-button';

function renderButton(button) {
  // Transfer the two static controls' existing icons and language label.
  return (
    <GlassButton
      id={button.id}
      title={button.title}
      aria-label={button.getAttribute('aria-label')}
      data-site-glass=""
      material="clear"
      tint={0.35}
      pull={false}
    >
      <span className="site-glass__label" dangerouslySetInnerHTML={{ __html: button.innerHTML }} />
    </GlassButton>
  );
}

const buttons = document.querySelectorAll('#controls > button[data-site-glass]');
if (buttons.length) {
  const root = createRoot(document.createElement('div'));
  const slots = Array.from(buttons, (button) => {
    const mount = document.createElement('span');
    mount.className = 'site-glass-slot';
    button.before(mount);
    return { button, mount };
  });

  // The theme and language scripts bind to these native buttons next.
  flushSync(() => root.render(slots.map(({ button, mount }) =>
    createPortal(renderButton(button), mount, button.id),
  )));
  slots.forEach(({ button, mount }) => {
    if (mount.firstElementChild) button.remove();
  });
}
