// Thai section of the site. Marks the content as Thai for browsers, screen
// readers and search engines; <html lang> is set before first paint.
export default function ThaiLayout({ children }) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: "document.documentElement.lang='th'" }}
      />
      <div lang="th">{children}</div>
    </>
  );
}
