import { createAzure } from "@ai-sdk/azure";
import {
  ModelRouterEmbeddingModel,
} from "@mastra/core/llm";
import type { ModelRouterModelId } from "@mastra/core/llm/model";

const defaultEmbeddingModel = process.env
  .DEFAULT_EMBEDDING_MODEL as ModelRouterModelId;

function validateModelId(
  modelId: ModelRouterModelId
): [string, string] {
  const parts = modelId.split("/");
  if (parts.length !== 2) {
    throw new Error(
      `Invalid model ID format: ${modelId}. Expected format is 'provider/modelName'.`
    );
  }
  return [parts[0], parts[1]];
}

export function getEmbeddingModel(
  modelId: ModelRouterModelId = defaultEmbeddingModel
) {
  const [providerName, modelName] = validateModelId(modelId);

  switch (providerName) {
    case "azure": {
      const provider = createAzure({
        resourceName: process.env.AZURE_RESOURCE_NAME as string,
        apiKey: process.env.AZURE_API_KEY as string,
      });
      return provider.textEmbedding(modelName);
    }
    case "ollama": {
      return new ModelRouterEmbeddingModel({
        providerId: "ollama",
        modelId: modelName,
        url: "http://localhost:11434/v1",
        apiKey: "not-needed",
      });
    }
    default:
      return new ModelRouterEmbeddingModel(modelId);
  }
}
