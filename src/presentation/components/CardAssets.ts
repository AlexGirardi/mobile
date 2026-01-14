export const cardAssets: Record<string, any> = {
    'OROS_1': require('../../../assets/cards/OROS_1.png'),
    'OROS_2': require('../../../assets/cards/OROS_2.png'),
    'OROS_3': require('../../../assets/cards/OROS_3.png'),
    'OROS_4': require('../../../assets/cards/OROS_4.png'),
    'OROS_5': require('../../../assets/cards/OROS_5.png'),
    'OROS_6': require('../../../assets/cards/OROS_6.png'),
    'OROS_7': require('../../../assets/cards/OROS_7.png'),
    'OROS_10': require('../../../assets/cards/OROS_10.png'),
    'OROS_11': require('../../../assets/cards/OROS_11.png'),
    'OROS_12': require('../../../assets/cards/OROS_12.png'),

    'COPAS_1': require('../../../assets/cards/COPAS_1.png'),
    'COPAS_2': require('../../../assets/cards/COPAS_2.png'),
    'COPAS_3': require('../../../assets/cards/COPAS_3.png'),
    'COPAS_4': require('../../../assets/cards/COPAS_4.png'),
    'COPAS_5': require('../../../assets/cards/COPAS_5.png'),
    'COPAS_6': require('../../../assets/cards/COPAS_6.png'),
    'COPAS_7': require('../../../assets/cards/COPAS_7.png'),
    'COPAS_10': require('../../../assets/cards/COPAS_10.png'),
    'COPAS_11': require('../../../assets/cards/COPAS_11.png'),
    'COPAS_12': require('../../../assets/cards/COPAS_12.png'),

    'ESPADAS_1': require('../../../assets/cards/ESPADAS_1.png'),
    'ESPADAS_2': require('../../../assets/cards/ESPADAS_2.png'),
    'ESPADAS_3': require('../../../assets/cards/ESPADAS_3.png'),
    'ESPADAS_4': require('../../../assets/cards/ESPADAS_4.png'),
    'ESPADAS_5': require('../../../assets/cards/ESPADAS_5.png'),
    'ESPADAS_6': require('../../../assets/cards/ESPADAS_6.png'),
    'ESPADAS_7': require('../../../assets/cards/ESPADAS_7.png'),
    'ESPADAS_10': require('../../../assets/cards/ESPADAS_10.png'),
    'ESPADAS_11': require('../../../assets/cards/ESPADAS_11.png'),
    'ESPADAS_12': require('../../../assets/cards/ESPADAS_12.png'),

    'BASTOS_1': require('../../../assets/cards/BASTOS_1.png'),
    'BASTOS_2': require('../../../assets/cards/BASTOS_2.png'),
    'BASTOS_3': require('../../../assets/cards/BASTOS_3.png'),
    'BASTOS_4': require('../../../assets/cards/BASTOS_4.png'),
    'BASTOS_5': require('../../../assets/cards/BASTOS_5.png'),
    'BASTOS_6': require('../../../assets/cards/BASTOS_6.png'),
    'BASTOS_7': require('../../../assets/cards/BASTOS_7.png'),
    'BASTOS_10': require('../../../assets/cards/BASTOS_10.png'),
    'BASTOS_11': require('../../../assets/cards/BASTOS_11.png'),
    'BASTOS_12': require('../../../assets/cards/BASTOS_12.png'),

    'BACK': require('../../../assets/cards/back.png'),
};

export const getCardAsset = (suit: string, value: number) => {
    return cardAssets[`${suit}_${value}`];
};
