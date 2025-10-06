import { gql } from '@apollo/client';

export const LIST_PS = gql`
  query List {
    listProductServices {
      productServiceId
      productServiceType
      productServiceName
      providerName
      status
      currency
      validFrom
      validTo
    }
  }
`;

export const GET_PS = gql`
  query Get($id: ID!) {
    getProductService(productServiceId: $id) {
      productServiceId
      productServiceType
      productServiceName
      providerId
      providerName
      currency
      status
      validFrom
      validTo
      description
      maintenanceCost { periodicity amount currency base exemptionCondition }
      commissions
      termsDuration
      benefits
      eligibilityCriteria
      clientType
      minOpeningStandards
      additionalNotes
      accounts {
        accountType accountSubType minimumOpeningAmount overdraftAvailability
        overdraftLimit interestRateCredit periodRateCredit interestRateDebit
        periodRateDebit maximumOperations operationScope
      }
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_PS = gql`
  mutation Create($input: ProductServiceInput!) {
    createProductService(input: $input) { productServiceId }
  }
`;

export const UPDATE_PS = gql`
  mutation Update($input: ProductServiceInput!) {
    updateProductService(input: $input) { productServiceId }
  }
`;

export const DELETE_PS = gql`
  mutation Del($id: ID!) { deleteProductService(productServiceId: $id) }
`;
