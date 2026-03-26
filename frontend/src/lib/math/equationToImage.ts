export async function equationToImage(latex: string): Promise<string> {
  const katex = (await import('katex')).default;
  const { toPng } = await import('html-to-image');

  // Create container - visible but off-screen so browser computes layout correctly
  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '0';
  wrapper.style.top = '0';
  wrapper.style.zIndex = '-9999';
  wrapper.style.pointerEvents = 'none';
  document.body.appendChild(wrapper);

  const container = document.createElement('div');
  container.style.display = 'inline-block';
  container.style.padding = '12px 16px';
  container.style.background = 'white';
  container.style.fontSize = '24px';
  wrapper.appendChild(container);

  // Render KaTeX
  const html = katex.renderToString(latex, {
    displayMode: true,
    throwOnError: false,
    output: 'htmlAndMathml',
  });
  container.innerHTML = html;

  // Wait for fonts
  await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 150));

  // html-to-image inlines all computed styles + fonts as base64
  // then uses SVG foreignObject with the browser's own CSS engine
  const dataUrl = await toPng(container, {
    pixelRatio: 3,
    backgroundColor: 'white',
  });

  // Cleanup
  document.body.removeChild(wrapper);

  return dataUrl;
}
