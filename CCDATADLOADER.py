import urllib.request
import schedule
import time

def smrkatikoks():
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_BTCUSDT_d.csv", "historical_data/BTC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_ETHUSDT_d.csv", "historical_data/ETH.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_LTCUSDT_d.csv", "historical_data/LTC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_LINKUSDT_d.csv", "historical_data/LINK.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_BNBUSDT_d.csv", "historical_data/BNB.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_XRPUSDT_d.csv", "historical_data/XRP.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_EOSUSDT_d.csv", "historical_data/EOS.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_TRXUSDT_d.csv", "historical_data/TRX.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_NEOUSDT_d.csv", "historical_data/NEO.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_XLMUSDT_d.csv", "historical_data/XLM.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_MATICUSDT_d.csv", "historical_data/MATIC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_SOLUSDT_d.csv", "historical_data/SOL.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_EGLDUSDT_d.csv", "historical_data/EGLD.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_DOTUSDT_d.csv", "historical_data/DOT.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_CAKEUSDT_d.csv", "historical_data/CAKE.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_AVAXUSDT_d.csv", "historical_data/AVAX.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_ALGOUSDT_d.csv", "historical_data/ALGO.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_ETCUSDT_d.csv", "historical_data/ETC.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_ADAUSDT_d.csv", "historical_data/ADA.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_DOGEUSDT_d.csv", "historical_data/DOGE.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_SHIBUSDT_d.csv", "historical_data/SHIB.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_BCHUSDT_d.csv", "historical_data/BCH.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_UNIUSDT_d.csv", "historical_data/UNI.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_ATOMUSDT_d.csv", "historical_data/ATOM.csv")
    urllib.request.urlretrieve("https://www.cryptodatadownload.com/cdd/Binance_XMRUSDT_d.csv", "historical_data/XMR.csv")

smrkatikoks()    

def pokretac():
    thisdict= smrkatikoks()

pokretac()
    
schedule.every(24).hours.do(pokretac)

while True:
    schedule.run_pending()

    time.sleep(1)