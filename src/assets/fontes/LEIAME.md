# Fontes

`bricolage-800-condensada.woff2` e `bricolage-700.woff2` são instâncias estáticas da
Bricolage Grotesque variável (`@fontsource-variable/bricolage-grotesque`), recortadas
para o subset latin. A variável inteira pesa ~77 KB; as duas instâncias somam ~40 KB.

- `800-condensada`: wght=800, wdth=75. Usada nos letreiros (`.grot`).
- `700`: wght=700, wdth=100. Usada em botões, links e nomes.

Para gerar de novo (precisa de `pip install fonttools brotli`):

```sh
SRC=node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wdth-normal.woff2
U="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+FEFF,U+FFFD"
fonttools varLib.instancer "$SRC" wdth=75 wght=800 -o /tmp/b800.ttf
fonttools varLib.instancer "$SRC" wdth=100 wght=700 -o /tmp/b700.ttf
pyftsubset /tmp/b800.ttf --unicodes="$U" --layout-features='*' --flavor=woff2 --output-file=src/assets/fontes/bricolage-800-condensada.woff2
pyftsubset /tmp/b700.ttf --unicodes="$U" --layout-features='*' --flavor=woff2 --output-file=src/assets/fontes/bricolage-700.woff2
```

Licença: SIL Open Font License 1.1 (`OFL.txt`).
