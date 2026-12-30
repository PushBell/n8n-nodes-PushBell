import {
    IDataObject,
    IExecuteFunctions,
    IHttpRequestOptions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
    JsonObject,
    NodeApiError,
    NodeConnectionTypes,
} from "n8n-workflow";

export class Pushbell implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'PushBell',
        name: 'pushbell',
        icon: {
            light: 'file:../../icons/Icon-iOS-Default.png',
            dark: 'file:../../icons/Icon-iOS-Dark.png',
        },
        group: ['output'],
        version: 1,
        subtitle: '={{$parameter["title"]}}',
        description: 'Send notifications via the PushBell API',
        defaults: {
            name: 'PushBell',
        },
        inputs: [NodeConnectionTypes.Main],
        outputs: [NodeConnectionTypes.Main],
        credentials: [
            {
                name: 'pushbellApi',
                required: true,
            },
        ],
        properties: [
            {
                displayName: 'Title',
                name: 'title',
                type: 'string',
                default: '',
                placeholder: 'My Notification',
                required: true,
            },
            {
                displayName: 'Description',
                name: 'description',
                type: 'string',
                default: '',
                placeholder: 'Something happened...',
                required: true,
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];

        for (let i = 0; i < items.length; i++) {
            try {
                const title = this.getNodeParameter('title', i) as string;
                const description = this.getNodeParameter('description', i) as string;

                const options: IHttpRequestOptions = {
                    method: 'POST',
                    url: 'https://www.pushbell.info/api/createNotification',
                    body: {
                        title,
                        description,
                    },
                    json: true,
                    timeout: 30000,
                };

                const response: unknown = await this.helpers.httpRequestWithAuthentication.call(
                    this,
                    'pushbellApi',
                    options,
                );

                const isObject =
                    typeof response === 'object' && response !== null && !Array.isArray(response);

                returnData.push({
                    json: (isObject ? response : { message: response }) as IDataObject,
                    pairedItem: { item: i },
                });
            } catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: { error: (error as Error).message },
                        pairedItem: { item: i },
                    });
                    continue;
                }

                throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
            }
        }

        return [returnData];
    }
}
