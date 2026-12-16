import CryptoJS from 'crypto-js';

class StorageManager {
    private static readonly LOCAL_STORAGE_TEST_KEY = '__LOCAL_STORAGE_TEST_KEY__storage_test__';
    private static readonly SESSION_STORAGE_TEST_KEY = '__SESSION_STORAGE_TEST_KEY__storage_test__';
    private static readonly COOKIE_TEST_NAME = 'testcookie';
    private static readonly SECRET_KEY = 'your_secret_key'; // Change this to a secure key

    // Check for Local Storage
    static isLocalStorageAvailable(): boolean {
        try {
            localStorage.setItem(this.LOCAL_STORAGE_TEST_KEY, 'test');
            localStorage.removeItem(this.LOCAL_STORAGE_TEST_KEY);
            return true;
        } catch (e) {
            return false;
        }
    }

    // Check for Session Storage
    static isSessionStorageAvailable(): boolean {
        try {
            sessionStorage.setItem(this.SESSION_STORAGE_TEST_KEY, 'test');
            sessionStorage.removeItem(this.SESSION_STORAGE_TEST_KEY);
            return true;
        } catch (e) {
            return false;
        }
    }

    // Check for Cookies
    static areCookiesEnabled(): boolean {
        document.cookie = `${this.COOKIE_TEST_NAME}=1`;
        const cookiesEnabled = document.cookie.indexOf(`${this.COOKIE_TEST_NAME}=`) !== -1;
        document.cookie = `${this.COOKIE_TEST_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`; // Clean up
        return cookiesEnabled;
    }

    // Encryption and Decryption Methods
    private static encrypt(data: string): string {
        return CryptoJS.AES.encrypt(data, this.SECRET_KEY).toString();
    }

    private static decrypt(ciphertext: string): string {
        const bytes = CryptoJS.AES.decrypt(ciphertext, this.SECRET_KEY);
        return bytes.toString(CryptoJS.enc.Utf8);
    }

    // Local Storage Methods with Encryption
    static setLocalStorage<T>(key: string, value: T): void {
        if (this.isLocalStorageAvailable()) {
            const encryptedData = this.encrypt(JSON.stringify(value));
            localStorage.setItem(key, encryptedData);
        } else {
            console.warn('Local Storage is not available.');
        }
    }

    static getLocalStorage<T>(key: string): T | null {
        try{
        if (this.isLocalStorageAvailable()) {
            const item = localStorage.getItem(key);
            try {
                return item ? JSON.parse(this.decrypt(item)) : null; // Check for null
            } catch(err) {
                console.error(err);
                localStorage.removeItem(key);
            }
        }
        console.warn('Local Storage is not available.');
        return null;
        }catch(e){
            console.error(e);
            return null;
        }
    }

    static removeLocalStorage(key: string): void {
        if (this.isLocalStorageAvailable()) {
            localStorage.removeItem(key);
        } else {
            console.warn('Local Storage is not available.');
        }
    }

    // Session Storage Methods with Encryption
    static setSessionStorage<T>(key: string, value: T): void {
        if (this.isSessionStorageAvailable()) {
            const encryptedData = this.encrypt(JSON.stringify(value));
            sessionStorage.setItem(key, encryptedData);
        } else {
            console.warn('Session Storage is not available.');
        }
    }

    static getSessionStorage<T>(key: string): T | null {
        if (this.isSessionStorageAvailable()) {
            const item = sessionStorage.getItem(key);
            try {
                if (item === null) {
                    return null; // No item found, return null
                }else{
                    //return item ? JSON.parse(this.decrypt(item)) : null; // Check for null
                    return item
                    ? (() => {
                        try {
                            return JSON.parse(this.decrypt(item));
                        } catch (e) {
                            return null;
                        }
                        })()
                    : null;
                }
            } catch(err) {
                console.error(err);
                sessionStorage.removeItem(key);
            }
        }
        console.warn('Session Storage is not available.');
        return null;
    }

    static removeSessionStorage(key: string): void {
        if (this.isSessionStorageAvailable()) {
            sessionStorage.removeItem(key);
        } else {
            console.warn('Session Storage is not available.');
        }
    }

    // Cookie Methods
    static setCookie(name: string, value: string, days: number = 7): void {
        if (this.areCookiesEnabled()) {
            const expires = new Date(Date.now() + days * 864e5).toUTCString();
            document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
        } else {
            console.warn('Cookies are not enabled.');
        }
    }

    static getCookie(name: string): string | null {
        if (this.areCookiesEnabled()) {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) {
                const cookieValue = parts.pop(); // This may be undefined
                return cookieValue ? decodeURIComponent(cookieValue.split(';').shift() || '') : null;
            }
        }
        console.warn('Cookies are not enabled.');
        return null;
    }

    static removeCookie(name: string): void {
        this.setCookie(name, '', -1); // Set cookie to expire
    }
}

export default StorageManager;