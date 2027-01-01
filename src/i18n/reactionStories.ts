// Gossip headlines for the Backstage cover. The server picks which of the three is shown.
// Keep in step with `backstage.stories` in the Expo app.
import type { Lang } from './index';

export const REACTION_STORIES: Record<Lang, Record<string, string[]>> = {
  es: {
    ARTIST_HOLD: [
      'Tres días de fiesta y nadie encuentra a {leader}',
      '{leader} tira la tele del hotel por la ventana. Con el hotel lleno',
      '{leader} se sube a cantar en una boda ajena, con muchas copas de más',
    ],
    MUTE: [
      'Pillan a {holder} en playback: se paró el disco',
      '{holder} se queda sin voz tras seis horas de karaoke',
      'Su mánager le quita el móvil a {holder} tras un tuit a las 4 de la mañana',
    ],
    STOP_BLAST: [
      '{holder} exige el escenario para su gran ego',
      '{holder} cierra con llave los camerinos de los demás',
      'Los demás grupos, atrapados en el ascensor. {holder}, no',
    ],
    DUEL: [
      '{holder} y {target} casi llegan a las manos en los premios',
      '{holder} a {target}: «Mi abuela canta mejor que tú»',
      '{holder} y {target} llegan con el mismo traje. Habrá guerra',
    ],
    ALLIANCE: [
      '{holder} y {target} hacen las paces a las 5 de la mañana',
      'Pillan a {holder} y {target} compartiendo kebab y secretos',
      '{holder} y {target} se tatúan el mismo logo. Mal escrito',
    ],
    FEATURING: [
      '{holder} aparece en la canción de {target}: dice «yeah» y cobra',
      '{holder} se cuela en el videoclip de {target}',
      '{holder} toca la pandereta para {target} y pide la mitad de la fama',
    ],
    RECORD_DEAL: [
      '{target} firma con {holder} sin leer la letra pequeña',
      '{holder} ficha a {target} en el baño de una discoteca',
      'Contrato en una servilleta: {target} ya es de {holder}',
    ],
    ROYALTIES: [
      '{holder} reclama: «Ese la, la, la era mío»',
      '{leader} paga a {holder} por usar su estornudo en un disco',
      'El abogado de {holder} encuentra dinero en el sofá de {leader}',
    ],
    COPYRIGHTS: [
      '{target} copió el éxito de {holder}. Hasta la tos',
      'El juez escucha las dos canciones y se ríe',
      '{holder} demuestra que {target} le robó el estribillo',
    ],
    SOLD_OUT: [
      '{holder} agota entradas. Su madre compró 200',
      'Cola de tres días para ver a {holder}',
      'Venden el sudor de {holder} en la reventa',
    ],
    BAD_REVIEW: [
      '«He oído lavadoras con más ritmo que {holder}»',
      'Un crítico pide que le devuelvan la tarde tras ver a {holder}',
      'El público de {holder} aplaude… cuando termina',
    ],
    MANAGEMENT_FEE: [
      'El mánager de {holder} estrena yate. {holder} va en bus',
      'El mánager cobra a {holder} por contestar «ok»',
      '{holder} paga las vacaciones de su mánager. Otra vez',
    ],
    CHARITY_SHOW: [
      '{leader} regala fans a {recipient} y lo cuenta 14 veces',
      'Gala benéfica: {leader} llora, {recipient} cobra',
      '{recipient} abre el concierto de {leader} y se lleva a su público',
    ],
  },
  en: {
    ARTIST_HOLD: [
      'Three days of partying and nobody can find {leader}',
      '{leader} throws the TV out of the window of a packed hotel',
      '{leader} gets up to sing at a stranger’s wedding after far too many drinks',
    ],
    MUTE: [
      '{holder} caught lip-syncing: the record got stuck',
      '{holder} has no voice left after six hours of karaoke',
      'Manager takes {holder}’s phone away after a 4 a.m. tweet',
    ],
    STOP_BLAST: [
      '{holder} demands the whole stage for one huge ego',
      '{holder} locks everyone else in their dressing rooms',
      'The other bands are stuck in the lift. {holder} is not',
    ],
    DUEL: [
      '{holder} and {target} almost come to blows at the awards',
      '{holder} to {target}: “My grandma sings better than you”',
      '{holder} and {target} turn up in the same outfit. This means war',
    ],
    ALLIANCE: [
      '{holder} and {target} make up at 5 in the morning',
      '{holder} and {target} caught sharing a kebab and secrets',
      '{holder} and {target} get the same logo tattooed. Misspelled',
    ],
    FEATURING: [
      '{holder} appears on {target}’s song: says “yeah” and gets paid',
      '{holder} sneaks into {target}’s music video',
      '{holder} plays tambourine for {target} and wants half the fame',
    ],
    RECORD_DEAL: [
      '{target} signs with {holder} without reading the small print',
      '{holder} signs {target} in a nightclub toilet',
      'Contract on a napkin: {target} now belongs to {holder}',
    ],
    ROYALTIES: [
      '{holder} claims: “That la, la, la was mine”',
      '{leader} pays {holder} for using a sneeze on a record',
      '{holder}’s lawyer finds money in {leader}’s sofa',
    ],
    COPYRIGHTS: [
      '{target} copied {holder}’s hit. Even the cough',
      'The judge listens to both songs and laughs',
      '{holder} proves that {target} stole the chorus',
    ],
    SOLD_OUT: [
      '{holder} sells out. Mum bought 200 tickets',
      'Three-day queue to see {holder}',
      '{holder}’s sweat is on sale with the ticket touts',
    ],
    BAD_REVIEW: [
      '“I have heard washing machines with more rhythm than {holder}”',
      'Critic wants the evening back after seeing {holder}',
      '{holder}’s audience claps… when it ends',
    ],
    MANAGEMENT_FEE: [
      '{holder}’s manager shows off a new yacht. {holder} takes the bus',
      'Manager bills {holder} for replying “ok”',
      '{holder} pays for the manager’s holiday. Again',
    ],
    CHARITY_SHOW: [
      '{leader} gives fans to {recipient} and mentions it 14 times',
      'Charity gala: {leader} cries, {recipient} cashes in',
      '{recipient} opens for {leader} and takes the crowd home',
    ],
  },
  pl: {
    ARTIST_HOLD: [
      'Trzy dni imprezy i nikt nie wie, gdzie jest {leader}',
      '{leader} wyrzuca hotelowy telewizor przez okno. Hotel był pełny',
      '{leader} śpiewa na cudzym weselu po zbyt wielu drinkach',
    ],
    MUTE: [
      '{holder} śpiewa z playbacku i wpada: płyta się zacięła',
      '{holder} traci głos po sześciu godzinach karaoke',
      '{holder} bez telefonu: menedżer reaguje na tweet z 4 rano',
    ],
    STOP_BLAST: [
      '{holder} żąda całej sceny dla swojego wielkiego ego',
      '{holder} zamyka na klucz garderoby pozostałych',
      'Inne zespoły utknęły w windzie. {holder} nie',
    ],
    DUEL: [
      '{holder} i {target} prawie biją się na gali',
      '{holder} kontra {target}: „Moja babcia śpiewa lepiej”',
      '{holder} i {target} przychodzą w tym samym stroju. Będzie wojna',
    ],
    ALLIANCE: [
      '{holder} i {target} godzą się o 5 rano',
      'Paparazzi: {holder} i {target} dzielą się kebabem i sekretami',
      '{holder} i {target} robią sobie ten sam tatuaż. Z błędem',
    ],
    FEATURING: [
      '{target} nagrywa hit. {holder} mówi w nim „yeah” i bierze pieniądze',
      '{target} kręci teledysk. {holder} wkrada się do kadru',
      '{target} śpiewa, {holder} gra na tamburynie i chce połowy sławy',
    ],
    RECORD_DEAL: [
      '{target} podpisuje umowę bez czytania. {holder} zaciera ręce',
      '{holder} podpisuje kontrakt w klubowej toalecie. Nowa gwiazda: {target}',
      'Umowa na serwetce: {holder} rządzi, {target} śpiewa',
    ],
    ROYALTIES: [
      '{holder}: „To la, la, la było moje”',
      '{leader} płaci za cudze kichnięcie na płycie. Kicha {holder}',
      'Prawnik znajduje pieniądze w kanapie. {leader} płaci, {holder} liczy',
    ],
    COPYRIGHTS: [
      '{target} kopiuje hit. {holder} rozpoznaje nawet swój kaszel',
      'Sędzia słucha obu piosenek i wybucha śmiechem',
      '{holder} udowadnia kradzież refrenu. Podejrzenie: {target}',
    ],
    SOLD_OUT: [
      '{holder} wyprzedaje bilety. Mama kupiła 200',
      'Trzy dni w kolejce po bilety. Gra {holder}',
      '{holder} poci się na scenie. Pot trafia na sprzedaż',
    ],
    BAD_REVIEW: [
      '„Słyszałem pralki z lepszym rytmem niż {holder}”',
      'Krytyk żąda zwrotu wieczoru. Na scenie: {holder}',
      '{holder} kończy koncert. Publiczność wreszcie klaszcze',
    ],
    MANAGEMENT_FEE: [
      'Menedżer kupuje jacht. {holder} jeździ autobusem',
      'Menedżer odpisuje „ok”. {holder} dostaje rachunek',
      '{holder} płaci za wakacje menedżera. Znowu',
    ],
    CHARITY_SHOW: [
      '{leader} oddaje fanów i wspomina o tym 14 razy. Zyskuje {recipient}',
      'Gala charytatywna: {leader} płacze, {recipient} zarabia',
      '{recipient} gra przed gwiazdą wieczoru. {leader} traci publiczność',
    ],
  },
};
