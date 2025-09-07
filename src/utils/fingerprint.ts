// Fingerprint scanner integration using WebAuthn API
export class FingerprintScanner {
  private static instance: FingerprintScanner;
  
  public static getInstance(): FingerprintScanner {
    if (!FingerprintScanner.instance) {
      FingerprintScanner.instance = new FingerprintScanner();
    }
    return FingerprintScanner.instance;
  }

  // Check if fingerprint authentication is supported
  public isSupported(): boolean {
    return !!(navigator.credentials && window.PublicKeyCredential);
  }

  // Register a new fingerprint for an employee
  public async registerFingerprint(employeeId: string): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('Fingerprint authentication not supported on this device');
    }

    try {
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array(32),
          rp: {
            name: "Employee Attendance System",
            id: window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(employeeId),
            name: employeeId,
            displayName: employeeId,
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 }, // ES256
            { type: "public-key", alg: -257 }, // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
          attestation: "direct",
        },
      });

      if (credential) {
        // Store the credential ID for future authentication
        localStorage.setItem(`fingerprint_${employeeId}`, credential.id);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Fingerprint registration failed:', error);
      return false;
    }
  }

  // Authenticate using fingerprint
  public async authenticateFingerprint(employeeId: string): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('Fingerprint authentication not supported on this device');
    }

    try {
      const credentialId = localStorage.getItem(`fingerprint_${employeeId}`);
      if (!credentialId) {
        throw new Error('No fingerprint registered for this employee');
      }

      const credential = await navigator.credentials.get({
        publicKey: {
          challenge: new Uint8Array(32),
          allowCredentials: [{
            id: new TextEncoder().encode(credentialId),
            type: "public-key",
            transports: ["internal"],
          }],
          userVerification: "required",
          timeout: 60000,
        },
      });

      return !!credential;
    } catch (error) {
      console.error('Fingerprint authentication failed:', error);
      return false;
    }
  }

  // Check if employee has registered fingerprint
  public hasRegisteredFingerprint(employeeId: string): boolean {
    return !!localStorage.getItem(`fingerprint_${employeeId}`);
  }

  // Remove fingerprint registration
  public removeFingerprint(employeeId: string): void {
    localStorage.removeItem(`fingerprint_${employeeId}`);
  }
}

// Alternative: For hardware fingerprint scanners (USB/Serial)
export class HardwareFingerprintScanner {
  private port?: SerialPort;
  private reader?: ReadableStreamDefaultReader;

  // Connect to hardware fingerprint scanner via Web Serial API
  public async connect(): Promise<boolean> {
    try {
      if (!('serial' in navigator)) {
        throw new Error('Web Serial API not supported');
      }

      this.port = await (navigator as any).serial.requestPort({
        filters: [
          { usbVendorId: 0x1234 }, // Replace with actual vendor ID
          { usbProductId: 0x5678 }, // Replace with actual product ID
        ],
      });

      await this.port.open({ baudRate: 9600 });
      this.reader = this.port.readable.getReader();
      return true;
    } catch (error) {
      console.error('Failed to connect to fingerprint scanner:', error);
      return false;
    }
  }

  // Read fingerprint data from hardware scanner
  public async readFingerprint(): Promise<string | null> {
    if (!this.reader) {
      throw new Error('Scanner not connected');
    }

    try {
      const { value, done } = await this.reader.read();
      if (done) return null;
      
      // Parse fingerprint data (implementation depends on scanner protocol)
      const fingerprintData = new TextDecoder().decode(value);
      return fingerprintData;
    } catch (error) {
      console.error('Failed to read fingerprint:', error);
      return null;
    }
  }

  // Disconnect from scanner
  public async disconnect(): Promise<void> {
    if (this.reader) {
      await this.reader.cancel();
      this.reader = undefined;
    }
    if (this.port) {
      await this.port.close();
      this.port = undefined;
    }
  }
}
