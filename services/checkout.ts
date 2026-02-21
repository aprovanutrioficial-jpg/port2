import { CartItem } from "../types";

/**
 * Gera a URL de checkout dinâmica para o Cartpanda.
 * Padrão solicitado: https://ism-digital.mycartpanda.com/checkout/ID:1&ID:1&hide-selector=ID,ID?utm_source=...
 * O hide-selector faz parte da string de produtos (separado por &) e as UTMs entram como query params (iniciando com ?).
 */
export const gerarCheckoutURL = (carrinho: CartItem[]): string | null => {
  if (carrinho.length === 0) {
    return null;
  }

  const baseURL = "https://ism-digital.mycartpanda.com/checkout/";

  // Mapeamento de IDs internos para IDs de checkout solicitados
  const ID_MAPPING: Record<string, string | string[]> = {
    '207511508': '207842761', // Português para Concursos
    '207511509': '207843398', // Cards Ilustrados de Português
    '207511511': '207843506', // 100 Dicas Rápidas de Gramática
    '207511510': '207843647', // 1000 Questões de Português
    '207511512': ['207843770', '207843773', '207843776', '207843783'], // Combo Completo
  };

  // 1. Coletar todos os IDs de checkout (achatando combos se necessário)
  const allCheckoutIds: string[] = [];
  carrinho.forEach(item => {
    const mapped = ID_MAPPING[item.id] || item.id;
    if (Array.isArray(mapped)) {
      allCheckoutIds.push(...mapped);
    } else {
      allCheckoutIds.push(mapped);
    }
  });

  // 2. Formatar IDs do carrinho (Padrão: ID:1&ID:1)
  const produtosPath = allCheckoutIds.map(id => `${id}:1`).join('&');

  // 3. Criar parâmetro hide-selector usando os IDs mapeados
  const idsList = allCheckoutIds.join(',');
  const hideSelectorPart = `&hide-selector=${idsList}`;

  // 4. Montar a URL Base (Produtos + Hide Selector)
  let finalURL = `${baseURL}${produtosPath}${hideSelectorPart}`;

  // 5. Capturar UTMs e outros parâmetros da URL atual
  const currentParams = window.location.search;

  // 6. Adicionar UTMs se existirem
  if (currentParams) {
    finalURL += currentParams;
  }

  return finalURL;
};