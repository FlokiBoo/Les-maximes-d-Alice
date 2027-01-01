import Head from 'next/head'
import Link from 'next/link'

const parties = [
  { url: '/maximes', nom: 'Les maximes de Maxime', texte: 'Des questions pour se découvrir', couleur: '#7B61FF', signe: '?' },
  { url: '/pattes-et-legendes/index.html', nom: 'Pattes & Légendes', texte: 'Quatre héros contre les monstres des légendes, de plus en plus fortes', couleur: '#E2662A', image: '/pattes-et-legendes/img/titre_chat.webp' },
  { url: '/jeu/index.html', nom: 'Orbes et Gardiens', texte: 'Le jeu de défense contre les Yokai', couleur: '#2F8A3A', signe: '●' },
  { url: '/motelo/index.html', nom: 'Motelo', texte: 'Le jeu de lettres contre des bots de ton niveau', couleur: '#2F55E8', signe: 'M' },
  { url: '/carrement/index.html', nom: 'Carrément', texte: 'Le jeu de cartes à quatre défis, en équipes', couleur: '#12352F', signe: 'C' },
  { url: '/yam/index.html', nom: 'Yam', texte: 'Le jeu de dés classique, en solo, contre des bots ou à plusieurs', couleur: '#8A1C46', signe: 'Y' },
  { url: '/retro-2026/index.html', nom: 'Rétro 2026', texte: 'Le bilan de l’année, Max et Kiki', couleur: '#C8482A', signe: '26' },
]

export default function Atelier() {
  return (
    <>
      <Head>
        <title>L&apos;Atelier de Maxime</title>
        <meta name="description" content="Des questions pour se découvrir et six jeux." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="atelier">
        <h1>L&apos;Atelier de Maxime</h1>
        <nav aria-label="Les parties du site">
          {parties.map(p => {
            const contenu = (
              <>
                <span style={{ background: p.couleur }}>{p.image ? <img src={p.image} alt="" /> : p.signe}</span>
                <div>
                  <h2>{p.nom}</h2>
                  <p>{p.texte}</p>
                </div>
              </>
            )
            return p.url.endsWith('.html') ? <a key={p.url} href={p.url}>{contenu}</a> : <Link key={p.url} href={p.url}>{contenu}</Link>
          })}
        </nav>
      </main>
    </>
  )
}
