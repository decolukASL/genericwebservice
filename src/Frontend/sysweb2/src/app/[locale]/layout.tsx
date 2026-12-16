export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "tc" }];
}

export default function LocaleSegmentLayout({ children }) {
  return children;
}
