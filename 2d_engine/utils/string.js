


export function float_to_string(float) {

    let before_point_nbr = 3
    let str =  float.toString()
    if (str.includes('.')) {
        let parts = str.split('.');
        let integerPart = parts[0];
        let decimalPart = parts[1];
        let suffix = ' '.repeat( Math.max( before_point_nbr - integerPart.length, 0) );

        return suffix + integerPart + '.' + decimalPart;
    }
    else{
        let integerPart = str;
        let suffix = ' '.repeat( Math.max( before_point_nbr - integerPart.length, 0) );
        return suffix + integerPart
    }

    return null;
}