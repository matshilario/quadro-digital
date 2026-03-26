export async function equationToImage(latex: string): Promise<string> {
  const katex = (await import('katex')).default;
  const html2canvas = (await import('html2canvas')).default;

  // Create hidden container
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.style.padding = '16px';
  container.style.background = 'transparent';
  container.style.fontSize = '24px';
  document.body.appendChild(container);

  // Render KaTeX
  const html = katex.renderToString(latex, {
    displayMode: true,
    throwOnError: false,
    output: 'html',
  });
  container.innerHTML = html;

  // Wait for fonts to load
  await document.fonts.ready;
  // Small delay to ensure rendering is complete
  await new Promise((r) => setTimeout(r, 100));

  // Capture as image
  const canvas = await html2canvas(container, {
    backgroundColor: null,
    scale: 3,
    logging: false,
  });

  const dataUrl = canvas.toDataURL('image/png');

  // Cleanup
  document.body.removeChild(container);

  return dataUrl;
}
