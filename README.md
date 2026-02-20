[![verzija](https://img.shields.io/badge/verzija-v1.51.1-green.svg)](https://github.com/velickovicdj/Klik-Trade-FS)

<h1 align="center">
	<br>
	<img src="/logo.png" width="100">
	<br>
    Klik-Trade
	<br>
</h1>

# Sadržaj

- [Instalacija](#instalacija)
- [Konfiguracija](#konfiguracija)
- [Početak](#početak)
- [Pristupanje Landing Stranici](#pristupanje-landing-stranici)
- [Prijavljivanje Problema](#prijavljivanje-problema)
- [Doprinošenje](#doprinošenje)
- [Kontakt](#kontakt)

# Instalacija

1.  Klonirati projekat sa GitHub repozitorijuma i ući u najviši nivo kloniranog repozitorijuma:
        
    ```bash
    git clone https://github.com/velickovicdj/Klik-Trade-FS.git
    cd Klik-Trade-FS
    ``` 
	
2.  Instalirati neophodne biblioteke za Django backend:
        
    ```bash
    pip install -r requirements.txt
    ``` 
    
3.  Preći u frontend folder i instalirati neophodne biblioteke za React frontend.
        
    ```bash
    cd frontend
    npm install
    ```

# Konfiguracija

U fajlu `Klik-Trade-FS/frontend/src/reducers/auth.js`:

Ako pokrećeš samo frontend i:
    
- želiš da privatne stranice budu dostupne frontend-u, postavi vrednost `user` na `true` unutar objekta `initialState`.
- želiš da admin stranice budu dostupne frontend-u, postavi vrednost `isSuperUser` na `true` unutar objekta `user` u okviru objekta `initialState`.
- želiš da stranice `/login` i `/register` budu dostupne frontend-u, postavi vrednost `user` na `false` unutar objekta `initialState`.

Ako pokrećeš celu aplikaciju, objekt `initialState` mora izgledati ovako:

```js  
const initialState = {
    access: getCookie("access"),
    refresh: getCookie("refresh"),
    isAuthenticated: false,
    // user: {
    //     isSuperUser: true,
    // }
    user: decodeSidInfo(getCookie("SID"), getCookie("SID_INFO"))
}
```

# Početak

## Pokretanje samo frontend-a

1.  Ući u frontend direktorijum.
    
    ```bash
    cd frontend // iz direktorijuma Klik-Trade-FS
    ``` 
    
2.  Pokrenuti React aplikaciju.
        
    ```bash
    npm start
    ``` 
    
    Sada će frontend biti dostupan preko URL-a `http://localhost:3000`.

## Pokretanje cele aplikacije (lokalno okruženje)

1.  Ući u frontend direktorijum.
        
    ```bash
    cd frontend // iz direktorijuma Klik-Trade-FS
    ``` 
    
2.  Izvršiti build React aplikacije.
        
    ```bash
    npm build
    ``` 

    Nakon ove komande ćeš biti upitan za unošenje verzije gde možeš pritisnuti Enter za trenutnu verziju ili uneti novu verziju (Unošenje nove verzije je važno ukoliko je bilo promena u frontend kodu koje treba da se odraze na produkcijskom serveru).
    
3.  Vratiti se u najviši nivo projekta.
        
    ```bash
    cd .. // iz direktorijuma Klik-Trade-FS/frontend
    ``` 
    
4.  Pokrenuti Django server.
        
    ```bash
    python manage.py runserver
    ```
    
    Sada će cela aplikacija biti dostupna preko URL-a `http://127.0.0.1:8000`.

**TIP 1:** Ukoliko si rebuild-ovao frontend sa pravilnom konfiguracijom (objašnjeno u produžetku), pokrenuo server, a vidiš da stranica nema promena / ne renderuje se / izbacuje error - **Obriši cache** u pregledaču. Da bi se sprečilo keširanje i tako buduće promene budu vidljive, čekiraj Disable cache u Ispect Element -> Network.

# Pristupanje landing stranici

Da bi pristupio landing stranici (`/`), korisnik mora biti odjavljen (To znači da **ako** se pokreće samo frontend,  `user` unutar pomenutog `initialState` objekta mora biti `false`). Takođe, vrednost `isRegistered` mora biti `false` u lokalnom skladištu (localStorage) pod stavkom `kliktrade_app_state` (ili jednostavno obrisati celu stavku), koja se može naći:

- Inspect Element -> Application -> Local Storage

# Prijavljivanje Problema

Ako naiđeš na grešku, imaš zahtev za novu funkcionalnost ili želiš predložiti poboljšanje, sledi ove korake pri prijavljivanju problema:

1.  Provera Postojećih Problema: Pre nego što kreiraš novi problem, pretraži postojeće probleme kako bi video da li je isti ili sličan problem već prijavljen.

2.  Kreiranje Novog Problema: Ako ne možeš pronaći postojeći problem, kreiraj novi. Obezbedi sledeće informacije:

   - Jasno i opisno ime problema.
   - Detaljni koraci za reprodukciju problema.
   - Očekivano i stvarno ponašanje.
   - Relevantne greške ili dnevnike događaja.
   - Informacije o tvom okruženju (npr. operativni sistem i pregledač).

3.  Označi svoj Problem: Kategorizuj svoj problem odgovarajućim oznakama, kao što su "greška", "zahtev za novu funkcionalnost" ili "dokumentacija".

4.  Diskusija: Budi spreman za diskusiju i pitanja vezana za tvoj problem. Održavaoci projekta i doprinosioci mogu tražiti dodatne informacije kako bi efikasno rešili problem.

# Doprinošenje

Ako doprinosiš projektu slanjem izmena u kodu ili unapređenjima, sledi ove opšte korake:

1.  Forkuj repozitorijum: Napravi kopiju projektnog repozitorijuma na GitHubu.

2.  Kreiranje grane: Napravi novu granu za svoj rad na osnovu grane `main`.

3.  Napravi izmene: Napravi planirane izmene ili dodatke u kodu.

4.  Testiranje izmena: Osiguraj da tvoje izmene rade kako je očekivano i da ne uvode nove probleme.

5.  Kreiranje Pull Zahteva: Pošalji pull zahtev u projektni repozitorijum sa detaljima o svojim izmenama, zašto su potrebne i povezanim problemima.

6.  Pregled Koda: Očekuj pregled koda i budi otvoren za pravljenje neophodnih izmena na osnovu povratnih informacija.

7.  Spajanje: Nakon odobrenja tvog pull zahteva, izmene će biti spojene u projekat.

# Kontakt

- Backend: [@SimkeSt](https://github.com/SimkeSt)
- Frontend: [@velickovicdj](https://github.com/velickovicdj)
- API: [@SimkeSt](https://github.com/SimkeSt), [@velickovicdj](https://github.com/velickovicdj)
- Testiranje: [@JovanVid](https://github.com/JovanVid)
