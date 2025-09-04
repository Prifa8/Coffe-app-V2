/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

// --- Helper Functions for Cookies ---
const setCookie = (name, value, days) => {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
};

const getCookie = (name) => {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
};


const GRINDERS_DATA = {
    'Comandante': {
        type: 'Manual',
        models: {
            'C40 Nitro Blade': {
                'Espresso': { range: '8-12 clicks', description: 'Fina' },
                'Moka': { range: '12-16 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '15-25 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '20-28 clicks', description: 'Media' },
                'Chemex': { range: '25-35 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '30-40 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '35-45 clicks', description: 'Muy Gruesa' }
            },
            'C60 Baracuda': {
                'Espresso': { range: '10-15 clicks', description: 'Fina' },
                'Moka': { range: '15-18 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '18-28 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '22-30 clicks', description: 'Media' },
                'Chemex': { range: '28-38 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '35-45 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '40-50 clicks', description: 'Muy Gruesa' }
            },
            'X25 Trailmaster': {
                'Espresso': { range: '9-14 clicks', description: 'Fina' },
                'Moka': { range: '14-18 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '16-26 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '22-29 clicks', description: 'Media' },
                'Chemex': { range: '26-36 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '32-42 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '38-48 clicks', description: 'Muy Gruesa' }
            }
        }
    },
    '1Zpresso': {
        type: 'Manual',
        models: {
            'JX-Pro': {
                'Espresso': { range: '12-16', description: 'Fina (Números en dial)' },
                'Moka': { range: '20-24', description: 'Fina-Media' },
                'Aeropress': { range: '24-30', description: 'Media' },
                'V60 / Pour Over': { range: '30-40', description: 'Media' },
                'Chemex': { range: '38-45', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '45-50', description: 'Gruesa' },
                'Cold Brew': { range: '50-55', description: 'Muy Gruesa' }
            },
            'K-Plus / K-Max': {
                 'Espresso': { range: '25-40 clicks', description: 'Fina' },
                 'Moka': { range: '45-55 clicks', description: 'Fina-Media' },
                 'Aeropress': { range: '50-65 clicks', description: 'Media' },
                 'V60 / Pour Over': { range: '60-90 clicks', description: 'Media' },
                 'Chemex': { range: '85-100 clicks', description: 'Media-Gruesa' },
                 'Prensa Francesa': { range: '90-120 clicks', description: 'Gruesa' },
                 'Cold Brew': { range: '110-140 clicks', description: 'Muy Gruesa' }
            }
        }
    },
    'Timemore': {
        type: 'Manual',
        models: {
            'Chestnut C2 / G1': {
                'Espresso': { range: '6-12 clicks', description: 'Fina' },
                'Moka': { range: '10-14 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '12-18 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '13-24 clicks', description: 'Media' },
                'Chemex': { range: '20-26 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '25-30 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '28-32 clicks', description: 'Muy Gruesa' }
            },
            'Chestnut C3': {
                'Espresso': { range: '7-9 clicks', description: 'Fina' },
                'Moka': { range: '10-12 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '13-15 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '15-19 clicks', description: 'Media' },
                'Chemex': { range: '20-23 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '24-27 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '28-30 clicks', description: 'Muy Gruesa' }
            },
            'Sculptor 078/078s': {
                 'Espresso': { range: '2-4', description: 'Fina' },
                 'Moka': { range: '5-7', description: 'Fina-Media' },
                 'Aeropress': { range: '6-10', description: 'Media' },
                 'V60 / Pour Over': { range: '8-12', description: 'Media' },
                 'Chemex': { range: '11-14', description: 'Media-Gruesa' },
                 'Prensa Francesa': { range: '13-16', description: 'Gruesa' },
                 'Cold Brew': { range: '15-18', description: 'Muy Gruesa' }
            }
        }
    },
    'Hario': {
        type: 'Manual',
        models: {
            'Skerton / Skerton Pro': {
                'Espresso': { range: '1-3 notches', description: 'Fina' },
                'Moka': { range: '3-4 notches', description: 'Fina-Media' },
                'Aeropress': { range: '4-6 notches', description: 'Media' },
                'V60 / Pour Over': { range: '5-7 notches', description: 'Media' },
                'Chemex': { range: '6-8 notches', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '7-9 notches', description: 'Gruesa' },
                'Cold Brew': { range: '8-10 notches', description: 'Muy Gruesa' }
            },
            'Mini Mill / Slim': {
                'Espresso': { range: '4-6 clicks', description: 'Fina' },
                'Moka': { range: '6-7 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '8-10 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '10-12 clicks', description: 'Media' },
                'Chemex': { range: '12-14 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '13-15 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '15-17 clicks', description: 'Muy Gruesa' }
            }
        }
    },
    'Porlex': {
        type: 'Manual',
        models: {
            'Mini / Tall': {
                'Espresso': { range: '1-4 clicks', description: 'Fina' },
                'Moka': { range: '4-6 clicks', description: 'Fina-Media' },
                'Aeropress': { range: '5-8 clicks', description: 'Media' },
                'V60 / Pour Over': { range: '7-9 clicks', description: 'Media' },
                'Chemex': { range: '8-10 clicks', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '10-12 clicks', description: 'Gruesa' },
                'Cold Brew': { range: '12-14 clicks', description: 'Muy Gruesa' }
            }
        }
    },
    'Gadnic (Manual)': {
        type: 'Manual',
        models: {
            'C10': {
                'Espresso': { range: 'Ajuste más fino', description: 'Fina' },
                'Moka': { range: 'Ajuste fino-medio', description: 'Fina-Media' },
                'V60 / Pour Over': { range: 'Ajuste medio', description: 'Media' },
                'Prensa Francesa': { range: 'Ajuste más grueso', description: 'Gruesa' },
            }
        }
    },
    'Baratza': {
        type: 'Eléctrico',
        models: {
            'Encore / Virtuoso+': {
                'Espresso': { range: '4-10', description: 'Fina' },
                'Moka': { range: '10-14', description: 'Fina-Media' },
                'Aeropress': { range: '12-18', description: 'Media' },
                'V60 / Pour Over': { range: '15-22', description: 'Media' },
                'Chemex': { range: '20-28', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '28-34', description: 'Gruesa' },
                'Cold Brew': { range: '32-40', description: 'Muy Gruesa' }
            },
            'Encore ESP': {
                'Espresso': { range: '1-20', description: 'Fina' },
                'Moka': { range: '21-25', description: 'Fina-Media' },
                'Aeropress': { range: '25-30', description: 'Media' },
                'V60 / Pour Over': { range: '28-35', description: 'Media-Gruesa' },
            },
            'Sette 270 / 270W': {
                'Espresso': { range: '5-10', description: 'Fina (Macro. Usar micro-ajustes)' },
                'Moka': { range: '12-15', description: 'Fina-Media (Macro)' },
                'Aeropress': { range: '13-18', description: 'Media (Macro)' },
                'V60 / Pour Over': { range: '15-22', description: 'Media (Macro)' },
            },
            'Vario+': {
                'Espresso': { range: '1-3', description: 'Fina (Macro)' },
                'Moka': { range: '3-5', description: 'Fina-Media (Macro)' },
                'Aeropress': { range: '5-7', description: 'Media (Macro)' },
                'V60 / Pour Over': { range: '7-9', description: 'Media-Gruesa (Macro)' },
            }
        }
    },
    'Fellow': {
        type: 'Eléctrico',
        models: {
            'Ode Brew Grinder': {
                'Aeropress': { range: '1-3', description: 'Media-Fina' },
                'V60 / Pour Over': { range: '2-5', description: 'Media' },
                'Chemex': { range: '4-7', description: 'Media-Gruesa' },
                'Prensa Francesa': { range: '7-9', description: 'Gruesa' },
                'Cold Brew': { range: '9-11', description: 'Muy Gruesa' },
            }
        }
    },
    'Eureka': {
        type: 'Eléctrico',
        models: {
            'Mignon (General)': {
                'Espresso': { range: '0.5-1.5', description: 'Fina' },
                'Moka': { range: '2-3', description: 'Fina-Media' },
                'V60 / Pour Over': { range: '3.5-5', description: 'Media' },
                'Prensa Francesa': { range: '5.5-7', description: 'Gruesa' },
            },
             'Mignon Specialita / Silenzio': {
                'Espresso': { range: '0.5-2', description: 'Fina (ajuste micrométrico)' },
                'Moka': { range: '2-3', description: 'Fina-Media' },
                'Aeropress': { range: '2.5-4', description: 'Media' },
                'V60 / Pour Over': { range: '3-4.5', description: 'Media' },
            },
            'Mignon Filtro / Crono': {
                'Aeropress': { range: '2-4', description: 'Media' },
                'V60 / Pour Over': { range: '3-5', description: 'Media' },
                'Prensa Francesa': { range: '6-8', description: 'Gruesa' },
            }
        }
    },
    'Mahlkönig': {
        type: 'Eléctrico',
        models: {
            'EK43': {
                'Espresso': { range: '1.5-2.5', description: 'Fina (Turco en 1)' },
                'V60 / Pour Over': { range: '7-9', description: 'Media' },
                'Prensa Francesa': { range: '10-11', description: 'Gruesa' },
                'Cold Brew': { range: '11-13', description: 'Muy Gruesa' }
            },
            'X54 Allround': {
                'Espresso': { range: '3-8', description: 'Fina' },
                'Moka': { range: '9-12', description: 'Fina-Media' },
                'V60 / Pour Over': { range: '18-25', description: 'Media' },
                'Prensa Francesa': { range: '28-32', description: 'Gruesa' },
            }
        }
    },
    'Kuc': {
        type: 'Eléctrico',
        models: {
            'Línea Kahve / C165': {
                'Espresso': { range: '1-5', description: 'Fina' },
                'Moka': { range: '6-10', description: 'Fina-Media' },
                'V60 / Pour Over': { range: '11-18', description: 'Media' },
                'Prensa Francesa': { range: '19-25', description: 'Gruesa' },
            }
        }
    },
    'Genérico Eléctrico': {
        type: 'Eléctrico',
        models: {
            'Oster / Gadnic Kahve / Integrados': {
                 'Espresso': { range: 'Ajuste más fino', description: 'Fina' },
                'Moka': { range: 'Un punto más grueso que Espresso', description: 'Fina-Media' },
                'V60 / Pour Over': { range: 'Ajuste en el rango medio', description: 'Media' },
                'Prensa Francesa': { range: 'Ajuste más grueso', description: 'Gruesa' },
            }
        }
    }
};

const MANUAL_BRANDS = Object.keys(GRINDERS_DATA).filter(brand => GRINDERS_DATA[brand].type === 'Manual').sort();
const AUTO_BRANDS = Object.keys(GRINDERS_DATA).filter(brand => GRINDERS_DATA[brand].type === 'Eléctrico').sort();

const GUIDE_METHODS = ['Espresso', 'V60', 'Aeropress', 'Chemex', 'Prensa Francesa', 'Moka Italiana'];
const METHOD_KEY_TO_DISPLAY_NAME = {
    'Espresso': 'Espresso',
    'V60 / Pour Over': 'V60',
    'Aeropress': 'Aeropress',
    'Chemex': 'Chemex',
    'Prensa Francesa': 'Prensa Francesa',
    'Moka': 'Moka Italiana',
};
const METHOD_DISPLAY_TO_KEY = Object.fromEntries(Object.entries(METHOD_KEY_TO_DISPLAY_NAME).map(([k, v]) => [v, k]));


function CookieBanner({ onConsent }) {
    return (
        <div className="cookie-consent-banner">
            <p>Usamos cookies para guardar tus configuraciones. ¿Estás de acuerdo?</p>
            <button onClick={onConsent}>Aceptar</button>
        </div>
    );
}

function GuideView({ onSelectMethod, savedSetups, onCopy, onShare, onDelete }) {
    return (
        <div className="app-container">
            <div className="guide-header">
                <h1>Guia de Cafe</h1>
                <h2>Seleccionar tipo de molienda</h2>
            </div>
            <ul className="guide-list">
                {GUIDE_METHODS.map(method => {
                    const dataMethodKey = METHOD_DISPLAY_TO_KEY[method] || method;
                    const saved = savedSetups[dataMethodKey];
                    const displayName = saved?.name || (saved ? `${saved.brand} - ${saved.model}` : null);
                    return (
                        <li key={method} className="guide-item">
                            <div className="guide-item-content">
                                <div>
                                    <span className="guide-item-name"><span className="play-icon">▶</span>{method}</span>
                                    {saved && (
                                        <div className="saved-setup-container">
                                            <span className="saved-setup-info">{displayName}</span>
                                            <div className="setup-actions">
                                                <button onClick={() => onCopy(dataMethodKey)} className="icon-button" aria-label="Copiar configuración">📄</button>
                                                <button onClick={() => onShare(dataMethodKey)} className="icon-button" aria-label="Compartir configuración">🔗</button>
                                                <button onClick={() => onDelete(dataMethodKey)} className="icon-button" aria-label="Eliminar configuración">🗑️</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <button 
                                className="add-button" 
                                onClick={() => onSelectMethod(method)}
                                aria-label={`Añadir ${method}`}
                            >
                                +
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

function CalculatorView({ initialMethodKey, onBack, onAccept, savedSetup }) {
    const [selectedBrand, setSelectedBrand] = useState(savedSetup?.brand || '');
    const [selectedModel, setSelectedModel] = useState(savedSetup?.model || '');
    const [customName, setCustomName] = useState(savedSetup?.name || '');

    const handleBrandChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedBrand(e.target.value);
        setSelectedModel('');
    };
    
    useEffect(() => {
        setSelectedBrand(savedSetup?.brand || '');
        setSelectedModel(savedSetup?.model || '');
        setCustomName(savedSetup?.name || '');
    }, [initialMethodKey, savedSetup]);

    const availableModels = selectedBrand ? Object.keys(GRINDERS_DATA[selectedBrand].models) : [];

    return (
        <div className="app-container">
            <div className="calculator-header">
                <button onClick={onBack} className="back-button" aria-label="Volver">‹</button>
                <h2>Seleccionar tipo de molino</h2>
            </div>
            
            <div className="form-group">
                <label htmlFor="name-input">Nombre del grano o día</label>
                <input
                    id="name-input"
                    type="text"
                    placeholder="Ej: Geisha de Sábado"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                />
            </div>

            <div className="form-group">
                <label htmlFor="brand-select">Marca</label>
                <select 
                    id="brand-select"
                    value={selectedBrand} 
                    onChange={handleBrandChange}
                    aria-label="Seleccionar marca del molinillo de café"
                >
                    <option value="" disabled>Elige una marca...</option>
                    <optgroup label="Molinillos Manuales">
                        {MANUAL_BRANDS.map(brand => <option key={brand} value={brand}>{brand}</option>)}
                    </optgroup>
                    <optgroup label="Molinillos Eléctricos">
                        {AUTO_BRANDS.map(brand => <option key={brand} value={brand}>{brand}</option>)}
                    </optgroup>
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="model-select">Modelo</label>
                <select 
                    id="model-select"
                    value={selectedModel} 
                    onChange={(e) => setSelectedModel(e.target.value)}
                    disabled={!selectedBrand}
                    aria-label="Seleccionar modelo del molinillo"
                >
                    <option value="" disabled>Elige un modelo...</option>
                    {availableModels.map(model => (
                        <option key={model} value={model}>{model}</option>
                    ))}
                </select>
            </div>
            
            <button 
                className="accept-button"
                onClick={() => onAccept(selectedBrand, selectedModel, customName)}
                disabled={!selectedBrand || !selectedModel || !customName.trim()}
            >
                ACEPTAR
            </button>
        </div>
    );
}

const BEAN_COUNTRIES = [ 'Colombia', 'Etiopía', 'Brasil', 'Guatemala', 'Honduras', 'Costa Rica', 'Perú', 'Nicaragua', 'Jamaica', 'Kenia', 'Indonesia', 'Ruanda', 'Burundi', 'El Salvador' ].sort();
const BEAN_REGIONS = {
    'Colombia': ['Huila', 'Antioquia', 'Nariño', 'Caldas'],
    'Etiopía': ['Yirgacheffe', 'Sidamo', 'Harrar', 'Limu'],
    'Brasil': ['Minas Gerais', 'São Paulo', 'Espíritu Santo'],
    'Guatemala': ['Antigua', 'Huehuetenango', 'Atitlán', 'Acatenango'],
    'Honduras': ['Copán', 'Santa Bárbara', 'Ocotepeque', 'Marcala'],
    'Costa Rica': ['Tarrazú', 'Valle Central', 'Tres Ríos'],
    'Perú': ['Cajero', 'Cusco', 'Junín', 'San Martín'],
    'Kenia': ['Nyeri', 'Kirinyaga', 'Kiambu'],
    'Indonesia': ['Sumatra (Mandheling, Gayo)', 'Java', 'Sulawesi (Toraja)'],
    'El Salvador': ['Apaneca-Ilamatepec', 'Alotepec-Metapán'],
    'Ruanda': ['Gishamwana', 'Kivu'],
    'Burundi': ['Kayanza', 'Ngozi'],
};
const BEAN_ALTITUDES = ['Más de 1.200 m s. n. m.', '1.500 - 2.000 m s. n. m.', 'Bajo 1.200 m s. n. m.', 'Más de 2.000 m s. n. m.'];
const BEAN_VARIETALS = [ 'Arábica', 'Robusta', 'Typica', 'Bourbon', 'Geisha (Gesha)', 'Pacamara', 'Caturra', 'Catuai', 'SL28', 'SL34', 'Mundo Novo', 'Castillo', 'Maragogype', 'Excelsa', 'Libérica', 'Icatu', 'Heirloom', 'Bourbon Amarillo' ].sort();
const BEAN_PROCESSES = [ 'Lavado', 'Natural', 'Honey (Miel)', 'Natural Anaeróbico', 'Semilavado (Pulped Natural)', 'Descascarillado Húmedo (Giling Basah)' ].sort();
const BEAN_BODIES = [ 'Ligero', 'Medio', 'Completo', 'Acuoso', 'Liviano', 'Suave', 'Terso', 'Sedoso', 'Cremoso', 'Oleoso', 'Untuoso', 'Jugoso' ].sort();


function BeanDetailsView({ onBack, onCalculate, initialDetails }) {
    const [details, setDetails] = useState({
        pais: initialDetails?.pais || '',
        region: initialDetails?.region || '',
        altura: initialDetails?.altura || '',
        varietal: initialDetails?.varietal || '',
        proceso: initialDetails?.proceso || '',
        cuerpo: initialDetails?.cuerpo || '',
        temp: initialDetails?.temp ?? 15,
        humidity: initialDetails?.humidity ?? 50,
        coffeeAmount: initialDetails?.coffeeAmount ?? 18,
    });

    const handleDetailsChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        const isNumericSlider = ['temp', 'humidity', 'coffeeAmount'].includes(name);

        if (name === 'pais') {
            setDetails(prev => ({ ...prev, pais: value, region: '' })); // Reset region when country changes
        } else {
            setDetails(prev => ({ ...prev, [name]: isNumericSlider ? parseInt(value, 10) : value }));
        }
    };

    const handleGetWeather = () => {
        if (!navigator.geolocation) {
            alert("La geolocalización no es compatible con tu navegador.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log("Lat:", position.coords.latitude, "Lon:", position.coords.longitude);
                alert("Ubicación obtenida. En una app real, se usaría para obtener el clima.");
                setDetails(prev => ({ ...prev, temp: 22, humidity: 65 }));
            },
            (error) => {
                let errorMessage = "Ocurrió un error al obtener la ubicación.";
                if (error.code === error.PERMISSION_DENIED) {
                    errorMessage = "Permiso de ubicación denegado. Por favor, habilítalo en la configuración de tu navegador.";
                }
                alert(errorMessage);
            }
        );
    };
    
    const availableRegions = details.pais ? BEAN_REGIONS[details.pais] || [] : [];

    return (
        <div className="app-container">
            <div className="calculator-header">
                <button onClick={onBack} className="back-button" aria-label="Volver">‹</button>
                <h2>Especificar Grano</h2>
            </div>
            
            <div className="form-wrapper">
                 <div className="form-group">
                     <div className="slider-group">
                        <label htmlFor="coffeeAmount">Cantidad de Café: {details.coffeeAmount}g</label>
                        <input 
                            type="range" 
                            id="coffeeAmount" 
                            name="coffeeAmount" 
                            min="5" 
                            max="100" 
                            value={details.coffeeAmount}
                            onChange={handleDetailsChange}
                        />
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="pais">País</label>
                    <select id="pais" name="pais" value={details.pais} onChange={handleDetailsChange}>
                        <option value="">No especifica</option>
                        {BEAN_COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                
                <div className="form-group">
                    <label htmlFor="region">Región</label>
                    <select id="region" name="region" value={details.region} onChange={handleDetailsChange} disabled={!details.pais || availableRegions.length === 0}>
                        <option value="">No especifica</option>
                        {availableRegions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="altura">Altura</label>
                    <select id="altura" name="altura" value={details.altura} onChange={handleDetailsChange}>
                        <option value="">No especifica</option>
                        {BEAN_ALTITUDES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                </div>
                
                <div className="form-group">
                    <label htmlFor="varietal">Varietal</label>
                    <select id="varietal" name="varietal" value={details.varietal} onChange={handleDetailsChange}>
                        <option value="">No especifica</option>
                        {BEAN_VARIETALS.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="proceso">Proceso</label>
                    <select id="proceso" name="proceso" value={details.proceso} onChange={handleDetailsChange}>
                         <option value="">No especifica</option>
                         {BEAN_PROCESSES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="cuerpo">Cuerpo</label>
                    <select id="cuerpo" name="cuerpo" value={details.cuerpo} onChange={handleDetailsChange}>
                         <option value="">No especifica</option>
                         {BEAN_BODIES.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                </div>
            </div>

            <div className="climate-card">
                <div className="climate-header">
                    <h3>Condiciones del Día</h3>
                    <button onClick={handleGetWeather} className="get-weather-button">Obtener Clima Actual</button>
                </div>
                
                <div className="slider-group">
                    <label htmlFor="temp">Temperatura: {details.temp}°C</label>
                    <input 
                        type="range" 
                        id="temp" 
                        name="temp" 
                        min="-10" 
                        max="40" 
                        value={details.temp}
                        onChange={handleDetailsChange}
                    />
                </div>

                <div className="slider-group">
                    <label htmlFor="humidity">Humedad: {details.humidity}%</label>
                    <input 
                        type="range" 
                        id="humidity" 
                        name="humidity" 
                        min="0" 
                        max="100"
                        value={details.humidity}
                        onChange={handleDetailsChange}
                    />
                </div>

                <p className="climate-disclaimer">
                    Los datos del clima son una aproximación. Ajusta manualmente para mayor precisión.
                </p>
            </div>

             <button 
                className="accept-button"
                onClick={() => onCalculate(details)}
            >
                CALCULAR CLICKS
            </button>
        </div>
    );
}

const parseRange = (rangeStr) => {
    if (!rangeStr || typeof rangeStr !== 'string' || rangeStr.toLowerCase().includes('definir') || rangeStr.toLowerCase().includes('ajuste')) {
        return { base: rangeStr, numbers: null, isDecimal: false };
    }
    const numbers = rangeStr.match(/\d+(\.\d+)?/g);
    if (!numbers) return { base: rangeStr, numbers: null, isDecimal: false };
    const isDecimal = rangeStr.includes('.');
    return { base: rangeStr, numbers: numbers.map(parseFloat), isDecimal };
};

function CalculationResultView({ setup, onBack, onSave, hasCookieConsent }) {
    const [extraNotes, setExtraNotes] = useState(setup.beanDetails?.extraNotes || '');
    
    const calculation = useMemo(() => {
        const { brand, model, methodKey, beanDetails } = setup;

        if (!brand || !model || !methodKey) {
            return { range: 'N/A', recommended: 'N/A', description: 'Faltan datos de configuración' };
        }

        const baseResult = GRINDERS_DATA[brand]?.models[model]?.[methodKey];
        if (!baseResult || !baseResult.range) {
            return { range: 'N/A', recommended: 'N/A', description: 'Ajuste no disponible para este método' };
        }

        const { base, numbers, isDecimal } = parseRange(baseResult.range);
        if (!numbers) {
            return { range: base, recommended: 'N/A', description: baseResult.description };
        }

        const safeDetails = beanDetails || {};
        let adjustment = 0;

        const altura = safeDetails.altura || '';
        const proceso = safeDetails.proceso || '';
        const temp = safeDetails.temp ?? 20;
        const humidity = safeDetails.humidity ?? 50;
        const coffeeAmount = safeDetails.coffeeAmount ?? 18;
        
        // Grain adjustments (finer for dense, coarser for soluble)
        if (altura.includes('1.500') || altura.includes('2.000')) adjustment -= 0.5; // Denser beans, grind finer
        if (altura.includes('Bajo 1.200')) adjustment += 0.5; // Less dense, grind coarser
        if (proceso.includes('Natural')) adjustment += 0.5; // More soluble, grind coarser to avoid over-extraction
        if (proceso.includes('Lavado')) adjustment -= 0.5; // Less soluble, grind finer

        // Environment adjustments
        if (temp < 10) adjustment -= 0.5; // Colder beans are more brittle, grind finer
        if (temp > 25) adjustment += 0.5; // Warmer, grind coarser
        if (humidity > 70) adjustment += 0.5; // High humidity, grind coarser

        // Dose adjustments
        if (coffeeAmount > 25) adjustment += 1; // Larger dose, coarser grind to reduce contact time
        if (coffeeAmount < 15) adjustment -= 1; // Smaller dose, finer grind

        const formatNumber = (num) => isDecimal ? parseFloat(num.toFixed(1)) : Math.round(num);
        
        const adjustedNumbers = numbers.map(n => Math.max(0, n + adjustment));
        const [start, end] = adjustedNumbers.map(formatNumber);
        
        const adjustedRange = (end !== undefined && end !== null) ? `${start} - ${end}` : `${start}`;
        const recommended = (end !== undefined && end !== null) ? formatNumber((start + end) / 2) : formatNumber(start);

        const unit = base.replace(/[\d.\- ]/g, '');

        return { 
            range: `${adjustedRange}${unit ? ` ${unit}` : ''}`, 
            recommended: `${recommended}${unit ? ` ${unit}` : ''}`, 
            description: baseResult.description 
        };

    }, [setup]);


    const handleSave = () => {
        if (!hasCookieConsent) return;
        onSave(extraNotes);
    };

    return (
        <div className="app-container">
            <div className="calculator-header">
                <button onClick={onBack} className="back-button" aria-label="Volver">‹</button>
                <h2>Resultado del Cálculo</h2>
            </div>
            
            <div className="result-card calculation-card">
                <h3>CLICKS APROXIMADOS</h3>
                <p className="grind-range">{calculation.range}</p>
                <h3>CLICK RECOMENDADO</h3>
                <p className="grind-recommended">{calculation.recommended}</p>
            </div>

            <div className="flavor-guide">
                <div className="flavor-profile">
                    <h4>Sabor Ácido</h4>
                    <p>Tu café está sub-extraído. Muele más fino (menos clicks/números más bajos) para aumentar la extracción.</p>
                </div>
                <div className="flavor-profile balanced">
                     <h4>Sabor Equilibrado</h4>
                    <p>¡Perfecto! Has encontrado el punto ideal de extracción para este grano.</p>
                </div>
                <div className="flavor-profile">
                     <h4>Sabor Amargo</h4>
                    <p>Tu café está sobre-extraído. Muele más grueso (más clicks/números más altos) para reducir la extracción.</p>
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="extra-notes">Datos Extras:</label>
                <textarea 
                    id="extra-notes"
                    value={extraNotes}
                    onChange={(e) => setExtraNotes(e.target.value)}
                    placeholder="Ej: Tueste medio, 18g de café, 30s de extracción..."
                    rows={4}
                />
            </div>

            {hasCookieConsent && (
                <button onClick={handleSave} className="accept-button">
                    GUARDAR
                </button>
            )}
        </div>
    );
}

function CopyTargetView({ onBack, onSelectTarget }) {
    return (
        <div className="app-container">
            <div className="calculator-header">
                <button onClick={onBack} className="back-button" aria-label="Volver">‹</button>
                <h2>Copiar a...</h2>
            </div>
            <ul className="guide-list copy-target-list">
                {GUIDE_METHODS.map(method => (
                    <li key={method} className="guide-item" onClick={() => onSelectTarget(method)}>
                        <span className="guide-item-name">{method}</span>
                        <span className="copy-arrow">›</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}


function App() {
    const [view, setView] = useState('guide'); // 'guide', 'calculator', 'beanDetails', 'calculationResult', 'copyTarget'
    const [selectedMethodKey, setSelectedMethodKey] = useState('');
    const [selectedMethodDisplay, setSelectedMethodDisplay] = useState('');
    const [selectedBrand, setSelectedBrand] = useState('');
    const [selectedModel, setSelectedModel] = useState('');
    const [selectedCustomName, setSelectedCustomName] = useState('');
    const [beanDetails, setBeanDetails] = useState({});
    const [savedSetups, setSavedSetups] = useState({});
    const [cookieConsent, setCookieConsent] = useState(getCookie("cookie_consent"));
    const [setupToCopy, setSetupToCopy] = useState(null);

    useEffect(() => {
        if (cookieConsent === 'true') {
            const setupsFromCookie = getCookie("saved_setups");
            if (setupsFromCookie) {
                try {
                    setSavedSetups(JSON.parse(setupsFromCookie));
                } catch(e) {
                    console.error("Error parsing saved setups cookie", e);
                }
            }
        }
    }, [cookieConsent]);

    const handleConsent = () => {
        setCookie("cookie_consent", "true", 365);
        setCookieConsent('true');
    };

    const handleFinalSave = (extraNotes) => {
        if (cookieConsent !== 'true') return;
        const newSetups = { 
            ...savedSetups, 
            [selectedMethodKey]: { 
                brand: selectedBrand, 
                model: selectedModel, 
                name: selectedCustomName,
                beanDetails: { ...beanDetails, extraNotes },
            } 
        };
        setSavedSetups(newSetups);
        setCookie("saved_setups", JSON.stringify(newSetups), 365);
        setView('guide');
    };

    const handleSelectMethod = (methodDisplayName: string) => {
        const dataMethodKey = METHOD_DISPLAY_TO_KEY[methodDisplayName] || methodDisplayName;
        setSelectedMethodKey(dataMethodKey);
        setSelectedMethodDisplay(methodDisplayName);
        setView('calculator');
    };

    const handleAcceptGrinderSelection = (brand, model, name) => {
        setSelectedBrand(brand);
        setSelectedModel(model);
        setSelectedCustomName(name);
        setView('beanDetails');
    };

    const handleCalculateClicks = (details) => {
        setBeanDetails(details);
        setView('calculationResult');
    };
    
    const handleDelete = (methodKey) => {
        const setupName = savedSetups[methodKey]?.name || 'esta configuración';
        if (window.confirm(`¿Estás seguro de que quieres eliminar "${setupName}"?`)) {
            const newSetups = { ...savedSetups };
            delete newSetups[methodKey];
            setSavedSetups(newSetups);
            if (cookieConsent === 'true') {
                setCookie("saved_setups", JSON.stringify(newSetups), 365);
            }
        }
    };

    const handleShare = async (methodKey) => {
        const setup = savedSetups[methodKey];
        if (!setup) return;

        // Re-calculate to get the clicks
        const baseResult = GRINDERS_DATA[setup.brand]?.models[setup.model]?.[methodKey];
        const { range, recommended } = calculation(setup, methodKey);


        const details = setup.beanDetails || {};
        const text = `
☕ Guía de Café: ${setup.name} ☕

Método: ${METHOD_KEY_TO_DISPLAY_NAME[methodKey] || methodKey}
Molinillo: ${setup.brand} ${setup.model}
Click Recomendado: ${recommended} (Rango: ${range})

--- Granos ---
Cantidad: ${details.coffeeAmount || 'N/A'}g
Varietal: ${details.varietal || 'No especifica'}
Origen: ${details.pais || 'No especifica'}${details.region ? `, ${details.region}` : ''}
Proceso: ${details.proceso || 'No especifica'}
Altura: ${details.altura || 'No especifica'}

--- Notas ---
${details.extraNotes || 'Sin notas.'}
        `.trim();

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Guía de Café: ${setup.name}`,
                    text: text,
                });
            } catch (error) {
                console.error('Error al compartir:', error);
            }
        } else {
            navigator.clipboard.writeText(text).then(() => {
                alert('¡Configuración copiada al portapapeles!');
            }).catch(err => {
                console.error('Error al copiar:', err);
            });
        }
    };
    
    // Stub calculation for sharing
    const calculation = (setup, methodKey) => {
        // This is a simplified version of the main calculation logic
        const baseResult = GRINDERS_DATA[setup.brand]?.models[setup.model]?.[methodKey];
        if (!baseResult) return { range: 'N/A', recommended: 'N/A' };
        return { range: baseResult.range, recommended: 'Ver en app' };
    };

    const handleCopy = (methodKey) => {
        setSetupToCopy(savedSetups[methodKey]);
        setView('copyTarget');
    };

    const handleSelectCopyTarget = (targetMethodDisplay) => {
        const targetMethodKey = METHOD_DISPLAY_TO_KEY[targetMethodDisplay];
        if (!setupToCopy) return;

        setSelectedMethodKey(targetMethodKey);
        setSelectedMethodDisplay(targetMethodDisplay);
        setSelectedBrand(setupToCopy.brand);
        setSelectedModel(setupToCopy.model);
        // Suggest a new name
        const newName = `${setupToCopy.name} (Copia)`;
        setSelectedCustomName(newName);
        setBeanDetails(setupToCopy.beanDetails);
        
        // Go directly to bean details to adjust
        setView('beanDetails');
    };

    const handleGoBackToGuide = () => {
        setView('guide');
    };

    const handleGoBackToCalculator = () => {
        setView('calculator');
    }
    
    const handleGoBackToBeanDetails = () => {
        setView('beanDetails');
    }

    const renderView = () => {
        const savedSetupForMethod = savedSetups[selectedMethodKey] || {};
        switch (view) {
            case 'calculator':
                return (
                    <CalculatorView 
                        initialMethodKey={selectedMethodKey}
                        onBack={handleGoBackToGuide}
                        onAccept={handleAcceptGrinderSelection}
                        savedSetup={savedSetupForMethod}
                    />
                );
             case 'beanDetails':
                return (
                    <BeanDetailsView
                        onBack={handleGoBackToCalculator}
                        onCalculate={handleCalculateClicks}
                        initialDetails={beanDetails || savedSetupForMethod.beanDetails}
                     />
                );
            case 'calculationResult':
                 const fullSetup = {
                    methodDisplay: selectedMethodDisplay,
                    methodKey: selectedMethodKey,
                    brand: selectedBrand,
                    model: selectedModel,
                    beanDetails: beanDetails,
                };
                return (
                    <CalculationResultView
                        setup={fullSetup}
                        onBack={handleGoBackToBeanDetails}
                        onSave={handleFinalSave}
                        hasCookieConsent={cookieConsent === 'true'}
                    />
                );
            case 'copyTarget':
                return (
                    <CopyTargetView 
                        onBack={handleGoBackToGuide}
                        onSelectTarget={handleSelectCopyTarget}
                    />
                );
            case 'guide':
            default:
                return (
                    <GuideView 
                        onSelectMethod={handleSelectMethod} 
                        savedSetups={savedSetups}
                        onCopy={handleCopy}
                        onShare={handleShare}
                        onDelete={handleDelete}
                    />
                );
        }
    };
    

    return (
        <>
            {renderView()}
            {!cookieConsent && <CookieBanner onConsent={handleConsent} />}
        </>
    );
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);