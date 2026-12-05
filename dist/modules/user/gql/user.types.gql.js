"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserType = exports.UserGQLGenderEnum = exports.UserGQLPrivacyEnum = exports.UserGQLProviderEnum = exports.UserGQLRoleEnum = exports.UserGQLAccountStatusEnum = exports.sayHiType = void 0;
const graphql_1 = require("graphql");
const user_enum_js_1 = require("../../../common/enum/user.enum.js");
exports.sayHiType = new graphql_1.GraphQLObjectType({
    name: "SayHiResponse",
    fields: {
        name: { type: graphql_1.GraphQLString },
    },
});
exports.UserGQLAccountStatusEnum = new graphql_1.GraphQLEnumType({
    name: "UserAccountStatusEnum",
    values: {
        ACTIVE: { value: user_enum_js_1.AccountStatusEnum.ACTIVE },
        ARCHIVE: { value: user_enum_js_1.AccountStatusEnum.ARCHIVE },
    },
});
exports.UserGQLRoleEnum = new graphql_1.GraphQLEnumType({
    name: "UserRoleEnum",
    values: {
        ADMIN: { value: user_enum_js_1.RoleEnum.ADMIN },
        USER: { value: user_enum_js_1.RoleEnum.USER },
    },
});
exports.UserGQLProviderEnum = new graphql_1.GraphQLEnumType({
    name: "UserProviderEnum",
    values: {
        GOOGLE: { value: user_enum_js_1.ProviderEnum.GOOGLE },
        SYSTEM: { value: user_enum_js_1.ProviderEnum.SYSTEM },
    },
});
exports.UserGQLPrivacyEnum = new graphql_1.GraphQLEnumType({
    name: "UserPrivacyEnum",
    values: {
        PRIVATE: { value: user_enum_js_1.PrivacyEnum.PRIVATE },
        PUBLIC: { value: user_enum_js_1.PrivacyEnum.PUBLIC },
    },
});
exports.UserGQLGenderEnum = new graphql_1.GraphQLEnumType({
    name: "UserGenderEnum",
    values: {
        FEMALE: { value: user_enum_js_1.GenderEnum.Female },
        MALE: { value: user_enum_js_1.GenderEnum.Male },
    },
});
exports.UserType = new graphql_1.GraphQLObjectType({
    name: "OneUserType",
    fields: () => {
        return {
            _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
            status: { type: new graphql_1.GraphQLNonNull(exports.UserGQLAccountStatusEnum) },
            changeStatusAt: { type: graphql_1.GraphQLString },
            firstName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            lastName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            username: {
                type: graphql_1.GraphQLString,
                resolve: (parent) => {
                    return parent.gender == user_enum_js_1.GenderEnum.Male
                        ? `MR:${parent.firstName} ${parent.lastName}`
                        : `MIS:${parent.firstName} ${parent.lastName}`;
                },
            },
            email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            password: { type: graphql_1.GraphQLString },
            DOB: { type: graphql_1.GraphQLString },
            image: { type: graphql_1.GraphQLString },
            coverImage: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
            confirmEmail: { type: graphql_1.GraphQLString },
            phone: { type: graphql_1.GraphQLString },
            changeCredentialsTime: { type: graphql_1.GraphQLString },
            twoStepVerification: { type: graphql_1.GraphQLBoolean },
            gender: { type: new graphql_1.GraphQLNonNull(exports.UserGQLGenderEnum) },
            role: { type: new graphql_1.GraphQLNonNull(exports.UserGQLRoleEnum) },
            provider: { type: new graphql_1.GraphQLNonNull(exports.UserGQLProviderEnum) },
            createdAt: { type: graphql_1.GraphQLString },
            updatedAt: { type: graphql_1.GraphQLString },
            privacy: { type: new graphql_1.GraphQLNonNull(exports.UserGQLPrivacyEnum) },
            followers: { type: new graphql_1.GraphQLList(exports.UserType) },
            following: { type: new graphql_1.GraphQLList(exports.UserType) },
        };
    },
});
