
import {CrmApi} from '../ApiConfi';

export const GetNegotiations = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetNegotiationsList`, {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error fetching negotiations:', error);
    throw error;
  }
}
