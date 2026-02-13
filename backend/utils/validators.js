const { cpf, cnpj } = require('cpf-cnpj-validator');
const axios = require('axios');

// CPF Validator
const validateCPF = (cpfValue) => {
  if (!cpfValue) return false;
  const cleanCPF = cpfValue.replace(/\D/g, '');
  return cpf.isValid(cleanCPF);
};

// CNPJ Validator
const validateCNPJ = (cnpjValue) => {
  if (!cnpjValue) return false;
  const cleanCNPJ = cnpjValue.replace(/\D/g, '');
  return cnpj.isValid(cleanCNPJ);
};

// Phone Validator (Brazilian format)
const validatePhone = (phone) => {
  if (!phone) return false;
  const cleanPhone = phone.replace(/\D/g, '');
  // Accepts formats: 11987654321, 1198765432, 55811987654321
  return cleanPhone.length >= 10 && cleanPhone.length <= 13;
};

// Email Validator
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// CEP Validator and fetcher
const validateCEP = async (cep) => {
  if (!cep) return { valid: false };
  
  const cleanCEP = cep.replace(/\D/g, '');
  if (cleanCEP.length !== 8) {
    return { valid: false };
  }

  try {
    const response = await axios.get(`https://viacep.com.br/ws/${cleanCEP}/json/`);
    
    if (response.data.erro) {
      return { valid: false };
    }

    return {
      valid: true,
      data: {
        street: response.data.logradouro || '',
        neighborhood: response.data.bairro || '',
        city: response.data.localidade || '',
        state: response.data.uf || '',
        zipCode: cleanCEP
      }
    };
  } catch (error) {
    return { valid: false };
  }
};

// Format CPF
const formatCPF = (cpfValue) => {
  if (!cpfValue) return '';
  const clean = cpfValue.replace(/\D/g, '');
  return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

// Format CNPJ
const formatCNPJ = (cnpjValue) => {
  if (!cnpjValue) return '';
  const clean = cnpjValue.replace(/\D/g, '');
  return clean.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
};

// Format Phone
const formatPhone = (phone) => {
  if (!phone) return '';
  const clean = phone.replace(/\D/g, '');
  
  if (clean.length === 11) {
    return clean.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (clean.length === 10) {
    return clean.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return clean;
};

// Format CEP
const formatCEP = (cep) => {
  if (!cep) return '';
  const clean = cep.replace(/\D/g, '');
  return clean.replace(/(\d{5})(\d{3})/, '$1-$2');
};

// Generate UUID v4
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

module.exports = {
  validateCPF,
  validateCNPJ,
  validatePhone,
  validateEmail,
  validateCEP,
  formatCPF,
  formatCNPJ,
  formatPhone,
  formatCEP,
  generateUUID
};

