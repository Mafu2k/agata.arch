import type { Content } from './schema';

export const seedContent: Content = {
  savedAt: '',
  note: 'Treść przykładowa',
  site: {
    name: 'agata.arch',
    role: {
      pl: 'Architektka',
      en: 'Architect'
    },
    lead: {
      pl: 'Projektuję domy i budynki publiczne. Pracę zaczynam od przekroju, bo widać na nim, czy budynek działa.',
      en: 'I design houses and public buildings. I start with the section, because it shows whether a building works.'
    },
    bio: {
      pl: 'To jest miejsce na kilka zdań o sobie: skąd jesteś, co skończyłaś, przy czym pracujesz i czego szukasz.\n\nTen tekst zmienisz w panelu, w zakładce „O mnie”.',
      en: 'This is the place for a few sentences about you.'
    },
    portrait: null,
    email: 'kontakt@example.com',
    phone: '',
    city: '',
    instagram: '',
    linkedin: '',
    behance: ''
  },
  projects: [
    {
      id: 'przyklad-biblioteka',
      slug: 'biblioteka-z-cegly',
      title: {
        pl: 'Biblioteka z cegły',
        en: 'Brick library'
      },
      place: 'Katowice',
      year: '2026',
      kind: 'publiczny',
      status: 'koncepcja',
      area: '2 400 m²',
      team: '',
      description: {
        pl: 'Budynek ma cztery kondygnacje i elewację z ceglanych żeber. Na parterze żebra stoją rzadko i zostawiają wejście z placu. Wyżej gęstnieją i osłaniają czytelnie od słońca.\n\nProjekt przykładowy. Zastąpią go prawdziwe prace.',
        en: 'A four-storey building with a facade of brick fins. They are widely spaced on the ground floor, where people come in from the square, and closer together above to shade the reading rooms.\n\nSample project, to be replaced by real work.'
      },
      images: [
        {
          id: 'biblioteka-widok',
          src: '/przyklad/biblioteka-widok.webp',
          width: 1800,
          height: 1200,
          color: '#8c584d',
          alt: {
            pl: 'Czerwony budynek na planie prostokąta, widok od narożnika',
            en: 'Red rectangular building seen from the corner'
          },
          drawing: false
        },
        {
          id: 'biblioteka-przekroj',
          src: '/przyklad/biblioteka-przekroj.webp',
          width: 2040,
          height: 1200,
          color: '#904031',
          alt: {
            pl: 'Przekrój przez schody i cztery kondygnacje',
            en: 'Section through the stairs and four floors'
          },
          drawing: true
        },
        {
          id: 'biblioteka-detal',
          src: '/przyklad/biblioteka-detal.webp',
          width: 1800,
          height: 1200,
          color: '#a34f3a',
          alt: {
            pl: 'Żebra elewacji widziane z dołu',
            en: 'Facade fins seen from below'
          },
          drawing: false
        }
      ],
      coverId: 'biblioteka-widok',
      color: '#9c4433',
      visible: true,
      featured: true,
      updatedAt: ''
    },
    {
      id: 'przyklad-laznia',
      slug: 'laznia-miejska',
      title: {
        pl: 'Łaźnia miejska',
        en: 'City baths'
      },
      place: 'Gliwice',
      year: '2025',
      kind: 'publiczny',
      status: 'konkurs',
      area: '780 m²',
      team: '',
      description: {
        pl: 'Hala z jednym basenem i dwoma rzędami kolumn. Światło wpada przez szczelinę w dachu nad środkiem wody. Od strony ogrodu zamiast ściany jest podcień.\n\nProjekt przykładowy. Zastąpią go prawdziwe prace.',
        en: 'A hall with one pool and two rows of columns. Daylight comes through a slot in the roof above the middle of the water. On the garden side a colonnade replaces the wall.\n\nSample project, to be replaced by real work.'
      },
      images: [
        {
          id: 'laznia-wnetrze',
          src: '/przyklad/laznia-wnetrze.webp',
          width: 1800,
          height: 1200,
          color: '#2f7277',
          alt: {
            pl: 'Wnętrze z basenem i świetlikiem w dachu',
            en: 'Interior with the pool and a skylight'
          },
          drawing: false
        },
        {
          id: 'laznia-widok',
          src: '/przyklad/laznia-widok.webp',
          width: 1800,
          height: 1200,
          color: '#3d4749',
          alt: {
            pl: 'Biała bryła z podcieniem na kolumnach',
            en: 'White volume with a colonnade'
          },
          drawing: false
        },
        {
          id: 'laznia-przekroj',
          src: '/przyklad/laznia-przekroj.webp',
          width: 2400,
          height: 1000,
          color: '#1c6d7b',
          alt: {
            pl: 'Przekrój podłużny przez halę basenową',
            en: 'Long section through the pool hall'
          },
          drawing: true
        }
      ],
      coverId: 'laznia-wnetrze',
      color: '#1f6b78',
      visible: true,
      featured: true,
      updatedAt: ''
    },
    {
      id: 'przyklad-kladka',
      slug: 'kladka-nad-kanalem',
      title: {
        pl: 'Kładka nad kanałem',
        en: 'Canal footbridge'
      },
      place: 'Gliwice',
      year: '2025',
      kind: 'krajobraz',
      status: 'studia',
      area: '26 m',
      team: '',
      description: {
        pl: 'Kładka dla pieszych z dwudziestu siedmiu drewnianych ram. Ramy są najwyższe pośrodku, a pomost i poręcz trzymają jedną linię.\n\nProjekt przykładowy. Zastąpią go prawdziwe prace.',
        en: 'A footbridge made of twenty-seven timber frames. The frames are tallest in the middle, while the deck and handrail stay level.\n\nSample project, to be replaced by real work.'
      },
      images: [
        {
          id: 'kladka-wnetrze',
          src: '/przyklad/kladka-wnetrze.webp',
          width: 1800,
          height: 1200,
          color: '#875f27',
          alt: {
            pl: 'Wnętrze kładki, perspektywa drewnianych ram',
            en: 'Inside the bridge, a perspective of timber frames'
          },
          drawing: false
        },
        {
          id: 'kladka-widok',
          src: '/przyklad/kladka-widok.webp',
          width: 1800,
          height: 1200,
          color: '#756244',
          alt: {
            pl: 'Kładka nad wodą, widok z brzegu',
            en: 'The bridge over water, seen from the bank'
          },
          drawing: false
        },
        {
          id: 'kladka-przekroj',
          src: '/przyklad/kladka-przekroj.webp',
          width: 2400,
          height: 889,
          color: '#846125',
          alt: {
            pl: 'Przekrój podłużny kładki i brzegów',
            en: 'Long section through the bridge and banks'
          },
          drawing: true
        }
      ],
      coverId: 'kladka-wnetrze',
      color: '#8a5f14',
      visible: true,
      featured: true,
      updatedAt: ''
    },
    {
      id: 'przyklad-stodola',
      slug: 'dom-w-stodole',
      title: {
        pl: 'Dom w stodole',
        en: 'Barn house'
      },
      place: 'Rudy',
      year: '2024',
      kind: 'dom',
      status: 'koncepcja',
      area: '164 m²',
      team: '',
      description: {
        pl: 'Dom ma dwie części pod dwuspadowym dachem, a między nimi dziedziniec z drzewem. W większej się mieszka, w mniejszej jest pracownia.\n\nProjekt przykładowy. Zastąpią go prawdziwe prace.',
        en: 'The house has two parts under a pitched roof, with a courtyard and a tree between them. The larger part is for living and the smaller one is a studio.\n\nSample project, to be replaced by real work.'
      },
      images: [
        {
          id: 'stodola-widok',
          src: '/przyklad/stodola-widok.webp',
          width: 1800,
          height: 1200,
          color: '#706740',
          alt: {
            pl: 'Zielona stodoła z tarasem',
            en: 'Green barn with a terrace'
          },
          drawing: false
        },
        {
          id: 'stodola-rzut',
          src: '/przyklad/stodola-rzut.webp',
          width: 2400,
          height: 1200,
          color: '#6e6742',
          alt: {
            pl: 'Rzut parteru',
            en: 'Ground floor plan'
          },
          drawing: true
        },
        {
          id: 'stodola-dziedziniec',
          src: '/przyklad/stodola-dziedziniec.webp',
          width: 1800,
          height: 1200,
          color: '#75683b',
          alt: {
            pl: 'Drzewo na dziedzińcu między dwiema częściami domu',
            en: 'Tree in the courtyard between the two parts of the house'
          },
          drawing: false
        },
        {
          id: 'stodola-przekroj',
          src: '/przyklad/stodola-przekroj.webp',
          width: 2400,
          height: 1143,
          color: '#79633c',
          alt: {
            pl: 'Przekrój podłużny',
            en: 'Long section'
          },
          drawing: true
        }
      ],
      coverId: 'stodola-widok',
      color: '#3f5a46',
      visible: true,
      featured: true,
      updatedAt: ''
    },
    {
      id: 'przyklad-skarpa',
      slug: 'dom-na-skarpie',
      title: {
        pl: 'Dom na skarpie',
        en: 'House on a slope'
      },
      place: 'Wisła',
      year: '2025',
      kind: 'dom',
      status: 'koncepcja',
      area: '210 m²',
      team: '',
      description: {
        pl: 'Trzy kondygnacje przesunięte względem siebie na zboczu. Dach niższej jest tarasem wyższej, więc z każdego piętra wychodzi się na zewnątrz.\n\nProjekt przykładowy. Zastąpią go prawdziwe prace.',
        en: 'Three storeys shifted against each other on a slope. The roof of each one is a terrace for the one above, so every floor has a way outside.\n\nSample project, to be replaced by real work.'
      },
      images: [
        {
          id: 'skarpa-widok',
          src: '/przyklad/skarpa-widok.webp',
          width: 1800,
          height: 1200,
          color: '#3d4749',
          alt: {
            pl: 'Trzy przesunięte bryły na zboczu',
            en: 'Three shifted volumes on a slope'
          },
          drawing: false
        },
        {
          id: 'skarpa-przekroj',
          src: '/przyklad/skarpa-przekroj.webp',
          width: 2160,
          height: 1200,
          color: '#8a2b51',
          alt: {
            pl: 'Przekrój poprzeczny przez dom i zbocze',
            en: 'Cross section through the house and slope'
          },
          drawing: true
        },
        {
          id: 'skarpa-front',
          src: '/przyklad/skarpa-front.webp',
          width: 1800,
          height: 1200,
          color: '#3d4749',
          alt: {
            pl: 'Widok domu od frontu',
            en: 'Front view of the house'
          },
          drawing: false
        }
      ],
      coverId: 'skarpa-widok',
      color: '#6e4a58',
      visible: true,
      featured: true,
      updatedAt: ''
    },
    {
      id: 'przyklad-pawilon',
      slug: 'pawilon-w-parku',
      title: {
        pl: 'Pawilon w parku',
        en: 'Park pavilion'
      },
      place: 'Chorzów',
      year: '2024',
      kind: 'krajobraz',
      status: 'konkurs',
      area: '170 m²',
      team: '',
      description: {
        pl: 'Okrągły pawilon z pionowych niebieskich płyt wokół fontanny. Między płytami można wejść do środka z kilku stron.\n\nProjekt przykładowy. Zastąpią go prawdziwe prace.',
        en: 'A round pavilion of vertical blue fins around a fountain. Visitors can walk in between the fins from several sides.\n\nSample project, to be replaced by real work.'
      },
      images: [
        {
          id: 'pawilon-widok',
          src: '/przyklad/pawilon-widok.webp',
          width: 1800,
          height: 1200,
          color: '#4b5faa',
          alt: {
            pl: 'Niebieski krąg z pionowych płyt',
            en: 'Blue ring of vertical fins'
          },
          drawing: false
        },
        {
          id: 'pawilon-wnetrze',
          src: '/przyklad/pawilon-wnetrze.webp',
          width: 1800,
          height: 1200,
          color: '#5265a9',
          alt: {
            pl: 'Środek pawilonu z okrągłą fontanną',
            en: 'Inside the pavilion with a round fountain'
          },
          drawing: false
        },
        {
          id: 'pawilon-rzut',
          src: '/przyklad/pawilon-rzut.webp',
          width: 1500,
          height: 1200,
          color: '#5363a4',
          alt: {
            pl: 'Rzut pawilonu',
            en: 'Pavilion plan'
          },
          drawing: true
        }
      ],
      coverId: 'pawilon-widok',
      color: '#3c4f94',
      visible: true,
      featured: true,
      updatedAt: ''
    }
  ]
};
