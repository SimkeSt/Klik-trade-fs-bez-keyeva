import React, { useState } from "react";
import { useLanguage } from "../../../../reducers/app";

import { searchableCoins } from "./Forecast";

import { Input } from "reactstrap";

export default function Search({ signs, profits, prices, setSearchSigns, setSearchProfits, setSearchPrices, setExpandedIndex }) {
    const { languageData, loading } = useLanguage("forecast/search");

    const [searchText, setSearchText] = useState("");

    const mapLabelsToData = (dataArray, signs, matchingLabels) => (
        matchingLabels.map(label => {
            const valueIndex = signs.findIndex(sign => sign === label);

            return dataArray[valueIndex];
        })
    );

    return(
        !loading && (
            <Input
                type="search"
                name="crypto-search"
                className="shrinked m-0 mt-sm-4 mb-3 text-center"
                value={searchText}
                onFocus={() => setExpandedIndex(null)}
                onChange={event => {
                    setSearchText(event.target.value);
    
                    const search = event.target.value.trim().toLowerCase();
                    
                    if (search.trim().length === 0) {
                        setSearchSigns(null);
                        setSearchProfits(null);
                        setSearchPrices(null);
    
                        return;
                    }
    
                    const matchingLabels = Object.entries(searchableCoins).filter(
                        ([symbol, fullName]) => {
                            return (symbol.toLowerCase().includes(search) || fullName.toLowerCase().includes(search));
                        }
                    ).map(([symbol, fullName]) => {
                        return signs.includes(symbol) ? symbol : "";
                    }).filter(symbol => symbol !== "");
                    
                    const matchingValues = mapLabelsToData(profits, signs, matchingLabels);
                    const matchingPrices = mapLabelsToData(prices, signs, matchingLabels);
    
                    setSearchSigns(matchingLabels);
                    setSearchProfits(matchingValues);
                    setSearchPrices(matchingPrices);
                }}
                placeholder={languageData.placeholder}
                style={{
                    maxWidth: "350px",
                    height: "50px"
                }}
            />
        )
    );
}