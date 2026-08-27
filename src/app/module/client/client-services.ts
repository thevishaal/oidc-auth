import { ApiError } from "../../common/utils/api-error.js";
import { AuthRepository } from "../auth/auth-repository.js";
import { generateRandomToken } from "../auth/utils/auth-tokens.js";
import { ClientRepository } from "./client-repository.js";
import type { ClientInputType } from "./dto/client-dto.js";

export class ClientServices {
  //* create client
  static async createClient(userId: string, data: ClientInputType) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw ApiError.unauthorized();
    }

    const { token: clientSecret, tokenHash: clientSecretHash } =
      generateRandomToken();

    const client = await ClientRepository.createClient(
      user.id,
      data,
      clientSecretHash,
    );

    if (!client) {
      throw ApiError.internal("Client not registered");
    }

    const urisData = data.redirectUris.map((uri) => ({
      clientId: client.clientId,
      redirectUri: uri,
    }));

    let redirectUris: { uri: string }[] = [];
    if (urisData.length > 0) {
      redirectUris = await ClientRepository.insertUris(urisData);
    }

    return {
      ...client,
      clientSecret,
      redirectUris: redirectUris.map((r) => r.uri),
      message: "Client registered successfully",
    };
  }
}
