// Datos iniciales del viaje (se usan la primera vez; después manda lo guardado)
export const INITIAL = {
 "perNight": 70,
 "alla": 2000,
 "savings": [
  {
   "id": "m1",
   "m": "Nov 2026",
   "a": 500
  },
  {
   "id": "m2",
   "m": "Dic 2026 (ahorro + aguinaldo)",
   "a": 1500
  },
  {
   "id": "m3",
   "m": "Ene 2027",
   "a": 500
  },
  {
   "id": "m4",
   "m": "Feb 2027",
   "a": 500
  },
  {
   "id": "m5",
   "m": "Mar 2027",
   "a": 500
  },
  {
   "id": "m6",
   "m": "Abr 2027",
   "a": 500
  }
 ],
 "stays": [
  {
   "id": "s1",
   "city": "Madrid",
   "nights": 2,
   "status": "reservado",
   "place": "Casa de un amigo",
   "price": 0,
   "notes": "Llego 12/5 a las 09:00"
  },
  {
   "id": "s2",
   "city": "Málaga",
   "nights": 3,
   "status": "reservado",
   "place": "Casa de mi tía",
   "price": 0,
   "notes": ""
  },
  {
   "id": "s3",
   "city": "Florencia",
   "nights": 2,
   "status": "reservado",
   "place": "Airbnb",
   "price": 150,
   "notes": ""
  },
  {
   "id": "s4",
   "city": "Roma",
   "nights": 4,
   "status": "reservado",
   "place": "Casa particular Underground",
   "price": 259,
   "notes": ""
  },
  {
   "id": "s5",
   "city": "Noruega",
   "nights": 7,
   "status": "reservado",
   "place": "Roadtrip (ver Noruega)",
   "price": null,
   "norway": true,
   "notes": "Auto eléctrico Hertz, ida y vuelta desde el aeropuerto de Bergen"
  },
  {
   "id": "s6",
   "city": "Ámsterdam",
   "nights": 2,
   "status": "reservado",
   "place": "Bunk Amsterdam",
   "price": 110,
   "notes": ""
  },
  {
   "id": "s7",
   "city": "París",
   "nights": 4,
   "status": "reservado",
   "place": "JO&JOE Paris Gentilly",
   "price": 208,
   "notes": "Gentilly, al sur de París"
  },
  {
   "id": "s8",
   "city": "Manchester",
   "nights": 2,
   "status": "reservado",
   "place": "Hospedaje Manchester",
   "price": 85,
   "notes": "Oasis en el Etihad (6/6), entrada pendiente de reventa"
  },
  {
   "id": "s9",
   "city": "Londres",
   "nights": 3,
   "status": "pendiente",
   "place": "",
   "price": null,
   "notes": ""
  },
  {
   "id": "s10",
   "city": "Madrid",
   "nights": 1,
   "status": "reservado",
   "place": "Casa de un amigo / aeropuerto",
   "price": 0,
   "notes": "Vuelo 11/6 06:00. Llegar a Barajas ~03:30"
  }
 ],
 "legs": [
  {
   "id": "l1",
   "date": "2027-05-11",
   "route": "Argentina → Madrid",
   "mode": "Vuelo",
   "status": "pagado",
   "detail": "Llega 12/5 09:00",
   "price": 846,
   "code": "",
   "notes": "Ida y vuelta (incluye la vuelta del 11/6)"
  },
  {
   "id": "l2",
   "date": "2027-05-14",
   "route": "Madrid → Málaga",
   "mode": "Tren",
   "status": "pendiente",
   "detail": "AVE directo, ~2h45",
   "price": null,
   "code": "",
   "notes": ""
  },
  {
   "id": "l3",
   "date": "2027-05-17",
   "route": "Málaga → Bolonia",
   "mode": "Vuelo",
   "status": "pagado",
   "detail": "07:10 → 09:45",
   "price": 95,
   "code": "",
   "notes": "85 EUR"
  },
  {
   "id": "l4",
   "date": "2027-05-17",
   "route": "Bolonia → Florencia",
   "mode": "Tren",
   "status": "pendiente",
   "detail": "Marconi Express + Frecciarossa/Italo, ~40 min",
   "price": null,
   "code": "",
   "notes": ""
  },
  {
   "id": "l5",
   "date": "2027-05-19",
   "route": "Florencia → Roma",
   "mode": "Tren",
   "status": "pendiente",
   "detail": "Frecciarossa / Italo, ~1h30",
   "price": null,
   "code": "",
   "notes": ""
  },
  {
   "id": "l6",
   "date": "2027-05-23",
   "route": "Roma → Bergen",
   "mode": "Vuelo",
   "status": "pagado",
   "detail": "Norwegian, sale 10:50",
   "price": 178,
   "code": "",
   "notes": "Retirar auto en Bergen a la llegada"
  },
  {
   "id": "l7",
   "date": "2027-05-23",
   "route": "Auto Hertz eléctrico (7 días)",
   "mode": "Auto",
   "status": "alla",
   "detail": "2.716,16 NOK en el mostrador",
   "price": 293,
   "code": "",
   "notes": "Preguntar cargo administrativo de peajes"
  },
  {
   "id": "l8",
   "date": "2027-05-23",
   "route": "Carga eléctrica Noruega",
   "mode": "Auto",
   "status": "estimado",
   "detail": "~270 kWh a ~5,5 NOK",
   "price": 170,
   "code": "",
   "notes": ""
  },
  {
   "id": "l9",
   "date": "2027-05-23",
   "route": "Peajes + ferries Noruega",
   "mode": "Auto",
   "status": "estimado",
   "detail": "AutoPASS, lo factura Hertz",
   "price": 130,
   "code": "",
   "notes": ""
  },
  {
   "id": "l10",
   "date": "2027-05-30",
   "route": "Bergen → Ámsterdam",
   "mode": "Vuelo",
   "status": "cotizado",
   "detail": "",
   "price": 183,
   "code": "",
   "notes": "Devolver el auto antes del vuelo"
  },
  {
   "id": "l11",
   "date": "2027-06-01",
   "route": "Ámsterdam → París",
   "mode": "Tren",
   "status": "pendiente",
   "detail": "Eurostar directo, ~3h20",
   "price": null,
   "code": "",
   "notes": ""
  },
  {
   "id": "l12",
   "date": "2027-06-05",
   "route": "París → Manchester",
   "mode": "Vuelo",
   "status": "cotizado",
   "detail": "",
   "price": 180,
   "code": "",
   "notes": "161 EUR"
  },
  {
   "id": "l13",
   "date": "2027-06-06",
   "route": "Oasis – Etihad Stadium",
   "mode": "Show",
   "status": "pendiente",
   "detail": "Buscar reventa oficial",
   "price": null,
   "code": "",
   "notes": "Opcional"
  },
  {
   "id": "l14",
   "date": "2027-06-07",
   "route": "Manchester → Londres",
   "mode": "Tren",
   "status": "pendiente",
   "detail": "Piccadilly → Euston, ~2h10",
   "price": null,
   "code": "",
   "notes": ""
  },
  {
   "id": "l15",
   "date": "2027-06-10",
   "route": "Londres → Madrid",
   "mode": "Vuelo",
   "status": "cotizado",
   "detail": "",
   "price": 111,
   "code": "",
   "notes": ""
  },
  {
   "id": "l16",
   "date": "2027-06-11",
   "route": "Madrid → Argentina",
   "mode": "Vuelo",
   "status": "pagado",
   "detail": "Sale 06:00",
   "price": 0,
   "code": "",
   "notes": "Incluido en el pasaje ida y vuelta"
  }
 ],
 "norway": [
  {
   "id": "n1",
   "date": "2027-05-23",
   "place": "Voss",
   "via": "Airbnb",
   "route": "Aeropuerto Bergen (retiro auto) → Voss",
   "drive": "~1h30",
   "status": "reservado",
   "price": 78.93,
   "notes": "Llego 13:10 aprox."
  },
  {
   "id": "n2",
   "date": "2027-05-24",
   "place": "Sogndal",
   "via": "Airbnb",
   "route": "Voss → Stalheim → Gudvangen → Lærdal → Sogndal",
   "drive": "~2h30",
   "status": "reservado",
   "price": 70,
   "notes": "Ferry Fodnes–Mannheller. Desvío opcional a Flåm"
  },
  {
   "id": "n3",
   "date": "2027-05-25",
   "place": "Stryn",
   "via": "Airbnb",
   "route": "Sogndal → Fjærland → Skei → Loen → Stryn",
   "drive": "~3h",
   "status": "reservado",
   "price": 95.76,
   "notes": ""
  },
  {
   "id": "n4",
   "date": "2027-05-26",
   "place": "Geiranger",
   "via": "Booking",
   "route": "Stryn → Geiranger",
   "drive": "~1h30",
   "status": "reservado",
   "price": 141,
   "notes": "Pueblo chico, muy turístico"
  },
  {
   "id": "n5",
   "date": "2027-05-27",
   "place": "Sula (Ålesund)",
   "via": "Airbnb",
   "route": "Geiranger → Eidsdal → Linge → Sula",
   "drive": "~2h30",
   "status": "reservado",
   "price": 66.84,
   "notes": "Ferry Eidsdal–Linge. Trollstigen opcional, chequear si está abierto"
  },
  {
   "id": "n6",
   "date": "2027-05-28",
   "place": "Førde",
   "via": "Airbnb",
   "route": "Sula → Førde",
   "drive": "~4h",
   "status": "reservado",
   "price": 60.32,
   "notes": "Día largo con ferries. Salir temprano"
  },
  {
   "id": "n7",
   "date": "2027-05-29",
   "place": "Bergen",
   "via": "Booking",
   "route": "Førde → Bergen",
   "drive": "~3h",
   "status": "reservado",
   "price": 49,
   "notes": "30/5 devolver auto y volar"
  }
 ],
 "extras": [],
 "places": {}
};

// Lugares recomendados por ciudad: [nombre, lat, lng, tip]
export const RECS = {
 'Madrid':[['Museo del Prado',40.4138,-3.6921,'Gratis de lun a sáb 18–20 h'],['Parque del Retiro',40.4153,-3.6845,'Palacio de Cristal y el estanque'],['Plaza Mayor',40.4155,-3.7074,'Bocadillo de calamares cerca'],['Mercado de San Miguel',40.4154,-3.709,'Tapeo, caro pero lindo'],['Palacio Real',40.418,-3.7143,'Atardecer en el Templo de Debod después'],['Templo de Debod',40.424,-3.7177,'El mejor atardecer de Madrid'],['Puerta del Sol',40.4169,-3.7035,'Kilómetro cero'],['Gran Vía',40.4203,-3.7058,'Terraza del Círculo de Bellas Artes'],['Museo Reina Sofía',40.4086,-3.6944,'El Guernica. Gratis algunas tardes'],['El Rastro',40.4087,-3.7075,'Mercado de pulgas, solo domingos']],
 'Málaga':[['Alcazaba',36.7212,-4.4157,'Entrada combinada con Gibralfaro'],['Castillo de Gibralfaro',36.7234,-4.4113,'Vista de toda la bahía'],['Teatro Romano',36.7211,-4.4163,'Gratis, al pie de la Alcazaba'],['Catedral de Málaga',36.7201,-4.4194,'Subí a las cubiertas'],['Museo Picasso',36.7216,-4.4183,'Gratis el domingo a la tarde'],['Calle Larios',36.7195,-4.4215,'Calle principal del centro'],['Mercado de Atarazanas',36.7183,-4.424,'Pescaíto frito'],['Muelle Uno',36.7174,-4.4137,'Paseo del puerto'],['Playa La Malagueta',36.7193,-4.4091,'Espetos de sardinas']],
 'Florencia':[['Duomo',43.7731,11.256,'Reservá la subida a la cúpula'],['Piazza della Signoria',43.7696,11.2558,'Palazzo Vecchio'],['Galería Uffizi',43.7678,11.2553,'Reservá con anticipación'],['Ponte Vecchio',43.768,11.2531,'Mejor al atardecer'],['Galleria dell’Accademia',43.7768,11.2586,'El David de Miguel Ángel'],['Mercato Centrale',43.7764,11.2534,'Lampredotto y pasta fresca'],['Piazzale Michelangelo',43.7629,11.265,'Atardecer con vista a la ciudad'],['Palazzo Pitti y Boboli',43.7651,11.25,'Jardines enormes'],['Santa Croce',43.7686,11.2622,'Basílica y plaza']],
 'Roma':[['Coliseo',41.8902,12.4922,'Reservá horario, combo con el Foro'],['Foro Romano y Palatino',41.8925,12.4853,'Misma entrada que el Coliseo'],['Panteón',41.8986,12.4769,'Entrada barata, se reserva'],['Fontana di Trevi',41.9009,12.4833,'Temprano para evitar gente'],['Piazza Navona',41.8992,12.4731,'Fuente de los Cuatro Ríos'],['Campo de’ Fiori',41.8956,12.4722,'Mercado a la mañana'],['Plaza de España',41.9057,12.4823,'Escalinata y Via Condotti'],['Basílica de San Pedro',41.9022,12.4539,'Gratis, código de vestimenta'],['Museos Vaticanos',41.9065,12.4536,'Capilla Sixtina, reservá'],['Castel Sant’Angelo',41.9031,12.4663,'Vista desde la terraza'],['Trastevere',41.8894,12.4703,'Para cenar a la noche']],
 'Noruega':[['Bryggen',60.3975,5.3245,'Muelle hanseático de Bergen'],['Monte Fløyen',60.3946,5.3428,'Funicular o subida a pie'],['Tvindefossen',60.7285,6.4794,'Cascada al costado de la ruta'],['Stalheim',60.8405,6.6813,'Mirador del valle de Nærøy'],['Flåm',60.8628,7.1137,'Pueblo al final del fiordo'],['Stegastein',60.9126,7.2079,'Mirador sobre el Aurlandsfjord'],['Iglesia de madera de Borgund',61.0473,7.8122,'Stavkirke del siglo XII'],['Glaciar Nigardsbreen',61.692,7.199,'Lengua glaciar con caminata corta'],['Glaciar Briksdalsbreen',61.664,6.812,'Caminata desde Olden'],['Loen Skylift',61.872,6.851,'Teleférico al monte Hoven'],['Dalsnibba',62.049,7.2706,'Mirador a 1.500 m sobre Geiranger'],['Ørnesvingen',62.116,7.164,'Curva del Águila sobre el fiordo'],['Trollstigen',62.4535,7.6683,'Chequear si está abierto'],['Mirador Fjellstua',62.474,6.164,'Ålesund desde arriba']],
 'Ámsterdam':[['Rijksmuseum',52.36,4.8852,'La ronda nocturna de Rembrandt'],['Museo Van Gogh',52.3584,4.8811,'Reservá horario'],['Casa de Ana Frank',52.3752,4.884,'Entradas se agotan semanas antes'],['Vondelpark',52.358,4.8686,'Ideal en bici'],['Jordaan',52.374,4.88,'Canales y cafés'],['Plaza Dam',52.3731,4.8926,'Centro histórico'],['De Wallen',52.3734,4.8986,'Barrio Rojo'],['Albert Cuypmarkt',52.3557,4.8946,'Mercado callejero, stroopwafels'],['A’DAM Lookout',52.3843,4.9022,'Ferry gratis desde Centraal']],
 'París':[['Torre Eiffel',48.8584,2.2945,'Subí por escalera hasta el 2.º piso, sale menos'],['Trocadéro',48.8616,2.2893,'La mejor foto de la torre'],['Arco del Triunfo',48.8738,2.295,'Vista de los Campos Elíseos'],['Museo del Louvre',48.8606,2.3376,'Reservá horario'],['Museo d’Orsay',48.86,2.3266,'Impresionistas'],['Notre-Dame',48.853,2.3499,'Reabierta, entrada gratis'],['Sainte-Chapelle',48.8554,2.345,'Vitrales increíbles'],['Jardín de Luxemburgo',48.8462,2.3372,'Picnic'],['Le Marais',48.859,2.361,'Falafel en rue des Rosiers'],['Montmartre y Sacré-Cœur',48.8867,2.3431,'Atardecer en las escalinatas']],
 'Manchester':[['Etihad Stadium',53.4831,-2.2004,'Oasis 6/6'],['Northern Quarter',53.484,-2.236,'Bares, disquerías y murales'],['Afflecks',53.4829,-2.2363,'Mercado alternativo'],['John Rylands Library',53.4806,-2.2484,'Biblioteca gótica, gratis'],['Museo de Ciencia e Industria',53.4771,-2.2546,'Gratis'],['Castlefield',53.4747,-2.256,'Canales y viaductos'],['Catedral de Manchester',53.4851,-2.2446,'Gratis'],['Old Trafford',53.4631,-2.2913,'Tour del estadio']],
 'Londres':[['Big Ben y Westminster',51.5007,-0.1246,'Cruzá el puente para la foto'],['London Eye',51.5033,-0.1196,'Caro, opcional'],['Palacio de Buckingham',51.5014,-0.1419,'Cambio de guardia a la mañana'],['Covent Garden',51.5117,-0.124,'Artistas callejeros'],['British Museum',51.5194,-0.127,'Gratis'],['Tate Modern',51.5076,-0.0994,'Gratis, mirador en el piso 10'],['Borough Market',51.5055,-0.091,'Almuerzo'],['Tower Bridge',51.5055,-0.0754,'Cruzalo a pie'],['Torre de Londres',51.5081,-0.0759,'Joyas de la Corona'],['Camden Market',51.5413,-0.1463,'Comida y ferias'],['Abbey Road',51.532,-0.1779,'El cruce de los Beatles'],['Hyde Park',51.5073,-0.1657,'Speakers’ Corner']]
};

// Coordenadas de los pueblos donde se duerme en Noruega
export const NORC = {n1:[60.628,6.418],n2:[61.229,7.1],n3:[61.905,6.716],n4:[62.101,7.206],n5:[62.43,6.2],n6:[61.452,5.857],n7:[60.3913,5.3221]};
