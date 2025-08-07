import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

// interface SignOption {
//     expiresIn?: string | number;
// }

const DEFAULT_SIGN_OPTION: SignOptions = {
    expiresIn: "1h",
}

export function generateAccessToken(payload: JwtPayload, options: SignOptions = DEFAULT_SIGN_OPTION) {
    
    const secret = process.env.SECRET_KEY; // gen with openssl rand -base64 32

    const token = jwt.sign(payload, secret!, options);
    return token;
}


// alternative to openssl rand -base64 32
/** 
    $bytes = New-Object Byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    [Convert]::ToBase64String($bytes)
**/
