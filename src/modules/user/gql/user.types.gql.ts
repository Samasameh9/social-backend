import { IUser } from "./../../../common/interface/user.interface";
import {
  GraphQLBoolean,
  GraphQLEnumType,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import {
  AccountStatusEnum,
  GenderEnum,
  PrivacyEnum,
  ProviderEnum,
  RoleEnum,
} from "../../../common/enum/user.enum.js";

export const sayHiType = new GraphQLObjectType({
  name: "SayHiResponse",
  fields: {
    name: { type: GraphQLString },
  },
});

export const UserGQLAccountStatusEnum = new GraphQLEnumType({
  name: "UserAccountStatusEnum",
  values: {
    ACTIVE: { value: AccountStatusEnum.ACTIVE },
    ARCHIVE: { value: AccountStatusEnum.ARCHIVE },
  },
});

export const UserGQLRoleEnum = new GraphQLEnumType({
  name: "UserRoleEnum",
  values: {
    ADMIN: { value: RoleEnum.ADMIN },
    USER: { value: RoleEnum.USER },
  },
});
export const UserGQLProviderEnum = new GraphQLEnumType({
  name: "UserProviderEnum",
  values: {
    GOOGLE: { value: ProviderEnum.GOOGLE },
    SYSTEM: { value: ProviderEnum.SYSTEM },
  },
});
export const UserGQLPrivacyEnum = new GraphQLEnumType({
  name: "UserPrivacyEnum",
  values: {
    PRIVATE: { value: PrivacyEnum.PRIVATE },
    PUBLIC: { value: PrivacyEnum.PUBLIC },
  },
});

export const UserGQLGenderEnum = new GraphQLEnumType({
  name: "UserGenderEnum",
  values: {
    FEMALE: { value: GenderEnum.Female },
    MALE: { value: GenderEnum.Male },
  },
});

export const UserType: GraphQLObjectType = new GraphQLObjectType({
  name: "OneUserType",
  fields: () => {
    return {
      _id: { type: new GraphQLNonNull(GraphQLID) },
      status: { type: new GraphQLNonNull(UserGQLAccountStatusEnum) },
      changeStatusAt: { type: GraphQLString },
      firstName: { type: new GraphQLNonNull(GraphQLString) },
      lastName: { type: new GraphQLNonNull(GraphQLString) },
      username: {
        type: GraphQLString,
        resolve: (parent: IUser) => {
          return parent.gender == GenderEnum.Male
            ? `MR:${parent.firstName} ${parent.lastName}`
            : `MIS:${parent.firstName} ${parent.lastName}`;
        },
      },
      email: { type: new GraphQLNonNull(GraphQLString) },
      password: { type: GraphQLString },
      DOB: { type: GraphQLString },
      image: { type: GraphQLString },
      coverImage: { type: new GraphQLList(GraphQLString) },
      confirmEmail: { type: GraphQLString },
      phone: { type: GraphQLString },
      changeCredentialsTime: { type: GraphQLString },
      twoStepVerification: { type: GraphQLBoolean },
      gender: { type: new GraphQLNonNull(UserGQLGenderEnum) },
      role: { type: new GraphQLNonNull(UserGQLRoleEnum) },
      provider: { type: new GraphQLNonNull(UserGQLProviderEnum) },
      createdAt: { type: GraphQLString },
      updatedAt: { type: GraphQLString },
      privacy: { type: new GraphQLNonNull(UserGQLPrivacyEnum) },
      followers: { type: new GraphQLList(UserType) },
      following: { type: new GraphQLList(UserType) },
    };
  },
});
