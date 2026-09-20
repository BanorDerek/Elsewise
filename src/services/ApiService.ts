// src/services/ApiService.ts

import Config from 'react-native-config';

const API_URL = Config.API_URL || 'http://localhost:3000/api';

export class ApiService {
  private static getAuthToken(): string | null {
    // Get from AsyncStorage or UserDataService
    return null;
  }

  private static async handleResponse(response: Response): Promise<any> {
    let json: any;
    try {
      json = await response.json();
    } catch (err) {
      throw new Error(`Invalid JSON response (status ${response.status})`);
    }

    if (!response.ok) {
      const message =
        json?.error?.message || `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return json;
  }

  static async get(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': this.getAuthToken() ? `Bearer ${this.getAuthToken()}` : '',
        },
      });
      return await this.handleResponse(response);
    } catch (err) {
      console.error(`[ApiService.get] ${API_URL}${endpoint} failed:`, err);
      throw err;
    }
  }

  static async post(endpoint: string, data: any): Promise<any> {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': this.getAuthToken() ? `Bearer ${this.getAuthToken()}` : '',
        },
        body: JSON.stringify(data),
      });
      return await this.handleResponse(response);
    } catch (err) {
      console.error(`[ApiService.post] ${API_URL}${endpoint} failed:`, err);
      throw err;
    }
  }

  static async put(endpoint: string, data: any): Promise<any> {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': this.getAuthToken() ? `Bearer ${this.getAuthToken()}` : '',
        },
        body: JSON.stringify(data),
      });
      return await this.handleResponse(response);
    } catch (err) {
      console.error(`[ApiService.put] ${API_URL}${endpoint} failed:`, err);
      throw err;
    }
  }

  static async delete(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': this.getAuthToken() ? `Bearer ${this.getAuthToken()}` : '',
        },
      });
      return await this.handleResponse(response);
    } catch (err) {
      console.error(`[ApiService.delete] ${API_URL}${endpoint} failed:`, err);
      throw err;
    }
  }
}