import React, { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

export const useCurrency = () => useContext(CurrencyContext);

export const CurrencyProvider = ({ children }) => {
    const [currency, setCurrency] = useState('IDR');
    const [rates, setRates] = useState({
        IDR: 1,
        USD: 0.000064,
        EUR: 0.000059,
        SGD: 0.000086
    });

    const formatPrice = (amountIDR) => {
        const converted = amountIDR * rates[currency];
        const symbols = {
            IDR: 'Rp',
            USD: '$',
            EUR: '€',
            SGD: 'S$'
        };

        if (currency === 'IDR') {
            return `${symbols[currency]} ${amountIDR.toLocaleString('id-ID')}`;
        }
        
        return `${symbols[currency]} ${converted.toLocaleString('en-US', { 
            minimumFractionDigits: 2, 
            maximumFractionDigits: 2 
        })}`;
    };

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, rates }}>
            {children}
        </CurrencyContext.Provider>
    );
};
