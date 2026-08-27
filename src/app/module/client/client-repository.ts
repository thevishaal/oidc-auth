import { db } from "../../common/db/index.js";
import { clientsTable, redirectUrisTable } from "../../common/db/schema.js";
import type { ClientInputType } from "./dto/client-dto.js";

export class ClientRepository {
  //* create client
  static async createClient(
    userId: string,
    data: Omit<ClientInputType, "redirectUris">,
    clientSecretHash: string,
  ) {
    const [client] = await db
      .insert(clientsTable)
      .values({
        name: data.name,
        clientSecretHash,
        appUrl: data.appUrl,
        allowedScopes: data.allowedScopes,
        userId,
      })
      .returning({
        clientId: clientsTable.id,
        name: clientsTable.name,
      });

    return client;
  }

  //* inset redirect uris
  static async insertUris(data: { redirectUri: string; clientId: string }[]) {
    const redirectUris = await db
      .insert(redirectUrisTable)
      .values(data)
      .returning({ uri: redirectUrisTable.redirectUri });
    return redirectUris;
  }
}
