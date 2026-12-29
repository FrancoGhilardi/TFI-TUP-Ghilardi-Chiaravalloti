import { type BrandedMail, brandedMailHtml } from "./mail-layout.js";

const MAIL: BrandedMail = {
  preview: "Usala para ingresar.",
  heading: "Tu clave temporal",
  greeting: "Hola, Ana:",
  intro: "Tu clave temporal es:",
  code: "Tmp2Pass3Key",
  terms: "Sirve una sola vez.",
  action: { label: "Ingresar al panel", url: "https://libreriamisueno.com.ar/admin/login" },
  closing: "Si no lo pediste, ignorá este mail.",
};

describe("brandedMailHtml", () => {
  it("is a whole document with the store's wordmark", () => {
    const html = brandedMailHtml(MAIL);

    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain('<html lang="es">');
    expect(html).toContain("LIBRERÍA");
    expect(html).toContain("Mi Sueño");
  });

  it("shows every part of the mail, with the action as a link", () => {
    const html = brandedMailHtml(MAIL);

    for (const part of [
      MAIL.preview,
      MAIL.heading,
      MAIL.greeting,
      MAIL.intro,
      MAIL.code,
      MAIL.terms,
      MAIL.closing,
    ]) {
      expect(html).toContain(part);
    }
    expect(html).toContain(`<a href="${MAIL.action.url}"`);
    expect(html).toContain("Ingresar al panel &rarr;</a>");
  });

  it("escapes every value", () => {
    const html = brandedMailHtml({
      ...MAIL,
      greeting: `Hola, <b>Ana</b> & "co":`,
      action: { label: "Ir", url: `https://x.test/?a=1&b="2"` },
    });

    expect(html).toContain("Hola, &lt;b&gt;Ana&lt;/b&gt; &amp; &quot;co&quot;:");
    expect(html).toContain('href="https://x.test/?a=1&amp;b=&quot;2&quot;"');
    expect(html).not.toContain("<b>Ana</b>");
  });
});
