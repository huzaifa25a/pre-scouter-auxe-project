export function extractDomain(url: any) {
  const domainRegex = /^(?:https?:\/\/)?(?:www\.)?([^\/\r\n]+)(?:\/|$)/i;
  const match = url.match(domainRegex);
  return match && match[1];
}

export function removeUnwantedUrls(
  urlArray: string[],
  currentUrl: string
): Promise<{ filteredUrls: string[]; pdfDocUrls: string[] }> {
  return new Promise((resolve, reject) => {
    try {
      const uniqueUrls: Set<string> = new Set();
      const normalizedUrls: Set<string> = new Set();
      const pdfUrls: string[] = [];  // Renamed to pdfUrls to reflect the change

      urlArray.forEach((url) => {
        const trimmedUrl = url.trim();
        // Remove hash and query parameters for normalization and extension detection
        const normalizedUrl = trimmedUrl.split('#')[0].split('?')[0];

        if (!normalizedUrls.has(normalizedUrl)) {
          normalizedUrls.add(normalizedUrl);

          // Check for URLs ending with .pdf, containing "-pdf", or having '/download' in the path
          if (/(\.pdf$)|(-pdf$)/i.test(normalizedUrl) || normalizedUrl.includes('/download')) {
            pdfUrls.push(trimmedUrl); // Add URLs that match PDF patterns to pdfUrls
          } else {
            uniqueUrls.add(trimmedUrl);
          }
        }
      });

      // Filter out unwanted URLs ensuring PDFs are excluded from filteredUrls
      const filteredUrls = Array.from(uniqueUrls).filter((url) => {
        // Normalize URL for extension detection
        const urlWithoutQuery = url.split('#')[0].split('?')[0];
        return (
          url !== currentUrl &&
          !shouldRemoveUrl(url) &&
          !/(\.pdf$)|(-pdf$)/i.test(urlWithoutQuery) &&  // Exclude PDF URLs from filteredUrls
          !urlWithoutQuery.includes('/download')  // Exclude download URLs as well
        );
      });

      resolve({ filteredUrls, pdfDocUrls: pdfUrls });  // Return only PDF URLs in pdfDocUrls
    } catch (error) {
      reject(error);
    }
  });
}


function shouldRemoveUrl(url: string): boolean {
  const patterns = [
    /^(https?:\/\/)?(www\.)?(facebook|x|twitter|instagram|linkedin|tiktok|pinterest|youtube)\.com/,
    /^mailto:/,
    /^tel:\d/,
    /\/#.+$/,
    /\.jpg$/i,
    /\.jpeg$/i,
    /\.png$/i,
    /\.gif$/i,
    /\.eot$/i,
    /\.otf$/i,
    /\.svg$/i,
    /\.ttf$/i,
    /\.woff$/i,
    /\.woff2$/i,
    /\.xml$/i,
    /\.pptx$/i,
    /\.xlsx$/i,
    /javascript:;/,
    /chrome-extension:\/\//,
  ];

  return (
    patterns.some((pattern) => pattern.test(url)) ||
    url.replaceAll(' ', '').length === 0
  );
}

export function isSocialMediaOrMailLink(url: string): boolean {
  const socialMediaRegex =
    /^(https?:\/\/)?(www\.)?(facebook|x|twitter|instagram|linkedin|tiktok|pinterest|youtube)\.com/;
  const mailRegex = /^mailto:/;
  const pdfRegex = /(\.pdf$)|(-pdf$)/i;  // Keep only PDF regex
  return (
    socialMediaRegex.test(url) ||
    mailRegex.test(url) ||
    pdfRegex.test(url) ||  // Only match PDFs
    url.includes('javascript:;') ||
    url.includes('chrome-extension://') ||
    url.replaceAll(' ', '').length === 0
  );
}