/* Ukázková data DPMA_IRIS. Upravuj tento soubor pro přidávání zastávek, linek a vozidel. */
window.IRIS_DATA = {
  stops: [
    { id: "anske-namesti", name: "Anské náměstí" },
    { id: "zs-ana", name: "ZŠ Ana" },
    { id: "okruzni", name: "Okružní" },
    { id: "sv-martina", name: "Svatého Martina" },
    { id: "kolombus", name: "Kolombus" },
    { id: "strnadova", name: "Strnadova" },
    { id: "lamovska", name: "Lamovská" }
  ],
  vehicles: [
    { id: "sor-ns12", name: "SOR NS 12", category: "Autobus" },
    { id: "skoda-32tr", name: "Škoda 32Tr", category: "Trolejbus" },
    { id: "skoda-45t", name: "Škoda 45T", category: "Tramvaj" }
  ],
  lines: [
    {
      id: "22", number: "22", color: "#176aa8", vehicleId: "sor-ns12",
      directions: [
        {
          id: "to-strnadova", name: "Strnadova",
          stops: [
            { stopId: "anske-namesti", minutes: 0 },
            { stopId: "zs-ana", minutes: 3 },
            { stopId: "okruzni", minutes: 6 },
            { stopId: "sv-martina", minutes: 9 },
            { stopId: "strnadova", minutes: 14 }
          ],
          calendars: {
            weekdays: [
              { from: "04:00", to: "06:00", interval: 15 },
              { from: "06:00", to: "09:00", interval: 5 },
              { from: "09:00", to: "13:00", interval: 10 },
              { from: "13:00", to: "18:00", interval: 7 },
              { from: "18:00", to: "22:00", interval: 15 },
              { from: "22:00", to: "23:30", interval: 30 }
            ],
            saturday: [
              { from: "05:00", to: "09:00", interval: 20 },
              { from: "09:00", to: "20:00", interval: 15 },
              { from: "20:00", to: "23:00", interval: 30 }
            ],
            sunday: [
              { from: "05:00", to: "09:00", interval: 30 },
              { from: "09:00", to: "20:00", interval: 20 },
              { from: "20:00", to: "23:00", interval: 30 }
            ]
          }
        },
        {
          id: "to-anske-namesti", name: "Anské náměstí",
          stops: [
            { stopId: "strnadova", minutes: 0 },
            { stopId: "sv-martina", minutes: 5 },
            { stopId: "okruzni", minutes: 8 },
            { stopId: "zs-ana", minutes: 11 },
            { stopId: "anske-namesti", minutes: 14 }
          ],
          calendars: {
            weekdays: [
              { from: "04:30", to: "23:30", interval: 12 }
            ],
            saturday: [
              { from: "05:30", to: "23:00", interval: 20 }
            ],
            sunday: [
              { from: "05:30", to: "23:00", interval: 30 }
            ]
          }
        }
      ]
    },
    {
      id: "74", number: "74", color: "#238b78", vehicleId: "skoda-32tr",
      directions: [
        {
          id: "to-kolombus", name: "Kolombus",
          stops: [
            { stopId: "anske-namesti", minutes: 0 },
            { stopId: "zs-ana", minutes: 3 },
            { stopId: "okruzni", minutes: 6 },
            { stopId: "sv-martina", minutes: 9 },
            { stopId: "kolombus", minutes: 14 }
          ],
          calendars: {
            weekdays: [
              { from: "05:00", to: "23:00", interval: 15 }
            ],
            saturday: [
              { from: "06:00", to: "22:00", interval: 20 }
            ],
            sunday: [
              { from: "06:00", to: "22:00", interval: 30 }
            ]
          }
        }
      ]
    }
  ]
};