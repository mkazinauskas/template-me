// Shared between the runtime conversion path (docx-to-pdf.ts) and the
// snapshot-building scripts (scripts/*-libreoffice-snapshot.ts) so the
// installed LibreOffice version and dependencies can never drift between
// "what a fresh install would get" and "what's baked into the snapshot".

// Amazon Linux 2023, because the install below uses dnf and RPMs.
export const SANDBOX_IMAGE = "vercel/sandbox/node:al-24";

// Full four-part version, as used by the download archive below.
export const LO_VERSION = "26.8.3.1";

const LO_DIR = `/opt/libreoffice${LO_VERSION.split(".").slice(0, 2).join(".")}`;

// The metric-compatible replacements for the fonts most .docx templates use
// (Liberation for Arial/Times New Roman/Courier New, Carlito for Calibri,
// Caladea for Cambria) are not listed here because LibreOffice's own RPMs
// bundle them (libobasis*-ooofonts) and Amazon Linux has no packages for them.
// Without them the PDF wraps/paginates differently than the document in Word.
const LO_DEPS = [
  "libXinerama",
  "libXrender",
  "libSM",
  "libICE",
  "cairo",
  "cups-libs",
  "mesa-libGL",
  "dbus-libs",
  "nss",
  "nspr",
  // Broad-coverage fallback font: without it, glyphs Times New Roman lacks
  // (e.g. Lithuanian/Baltic ogonek letters į, ų) render as tofu boxes.
  "google-noto-sans-fonts",
];

export const INSTALL_LIBREOFFICE_CMD = [
  "cd /tmp",
  // The archive keeps every release; the main download site removes old ones.
  `curl -fsSL -o lo.tar.gz https://downloadarchive.documentfoundation.org/libreoffice/old/${LO_VERSION}/rpm/x86_64/LibreOffice_${LO_VERSION}_Linux_x86-64_rpm.tar.gz`,
  "mkdir -p lo",
  "tar xzf lo.tar.gz -C lo --strip-components=1",
  "cd lo/RPMS",
  "sudo dnf install -y ./*.rpm",
  `sudo dnf install -y ${LO_DEPS.join(" ")}`,
  // The RPMs don't put soffice on the PATH.
  `sudo ln -sf ${LO_DIR}/program/soffice /usr/local/bin/soffice`,
].join(" && ");
