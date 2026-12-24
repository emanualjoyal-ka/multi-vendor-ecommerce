import argon2 from "argon2";

export const hashCredential = async (credential: string): Promise<string> => {
    return await argon2.hash(credential);
};

export const verifyCredential = async (hashedCredential: string,credential: string): Promise<boolean> => {
    return await argon2.verify(hashedCredential, credential);
};
