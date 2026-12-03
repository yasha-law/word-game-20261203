export function createInput(canvas, onAction) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const shiftedLetter = event.key.length === 1 && event.key !== key;
    if (!shiftedLetter && !event.shiftKey && key === 'h') { onAction({ type: 'hint' }); event.preventDefault(); }
    else if (!shiftedLetter && !event.shiftKey && key === 'r') { onAction({ type: 'restart' }); event.preventDefault(); }
    else if (!shiftedLetter && !event.shiftKey && (key === 'p' || event.code === 'Escape')) { onAction({ type: 'pause' }); event.preventDefault(); }
    else if (!shiftedLetter && !event.shiftKey && key === 'm') { onAction({ type: 'mute' }); event.preventDefault(); }
    else if (/^[a-z]$/.test(key)) { onAction({ type: 'letter', value: key }); event.preventDefault(); }
    else if (event.code === 'Enter') { onAction({ type: 'submit' }); event.preventDefault(); }
    else if (event.code === 'Backspace') { onAction({ type: 'backspace' }); event.preventDefault(); }
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    onAction({ type: 'pointer', clientX: event.clientX, clientY: event.clientY, rect });
  });
}
