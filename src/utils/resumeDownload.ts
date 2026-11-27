/**
 * Reliable resume download utility handling browser & iframe sandbox restrictions.
 */
export async function downloadResumeFile(
  filename = 'Charan_Madala_VLSI_Physical_Design_Resume.pdf'
): Promise<{ success: boolean; message: string }> {
  const resumePath = '/assets/Charan_Madala_VLSI_Physical_Design_Resume.pdf';

  try {
    const response = await fetch(resumePath, { cache: 'no-store' });
    if (response.ok) {
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.setAttribute('style', 'display: none;');
      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 1500);

      return {
        success: true,
        message: 'Download initiated successfully!',
      };
    }
  } catch {
    // Fall back to direct anchor below
  }

  // Fallback for sandboxed iframes or restricted fetch environments
  try {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = resumePath;
    fallbackLink.target = '_blank';
    fallbackLink.rel = 'noopener noreferrer';
    fallbackLink.download = filename;
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    document.body.removeChild(fallbackLink);
    return {
      success: true,
      message: 'Opening PDF in new window...',
    };
  } catch {
    return {
      success: false,
      message: 'Browser restricted download. View the digital résumé in this window.',
    };
  }
}
