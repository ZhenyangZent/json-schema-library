import { strict as assert } from "assert";
import { compileSchema } from "../compileSchema";
import { isSchemaNode } from "../SchemaNode";

describe("keyword : dependencies : reduce", () => {
    it("should not mutate schema.required when reducing property dependencies", () => {
        const schema = {
            $schema: "draft-07",
            type: "object",
            required: ["x"],
            dependencies: {
                a: ["b"]
            }
        };
        const node = compileSchema(schema);
        assert.equal(node.validate({ x: 1 }).valid, true);

        const { node: reduced } = node.reduceNode({ a: 1 });
        assert(isSchemaNode(reduced));
        assert.deepEqual(reduced.schema.required, ["x", "b"]);
        assert.deepEqual(schema.required, ["x"]);
        assert.equal(node.validate({ x: 1 }).valid, true);
        assert.equal(compileSchema(schema).validate({ x: 1 }).valid, true);
    });

    it("should not mutate schema.required when reducing schema dependencies", () => {
        const schema = {
            $schema: "draft-07",
            type: "object",
            required: ["x"],
            dependencies: {
                a: {
                    required: ["b"]
                }
            }
        };
        const node = compileSchema(schema);

        const { node: reduced } = node.reduceNode({ a: 1 });
        assert(isSchemaNode(reduced));
        assert.deepEqual(reduced.schema.required, ["x", "b"]);
        assert.deepEqual(schema.required, ["x"]);
        assert.equal(node.validate({ x: 1 }).valid, true);
    });

    it("should not mutate schema.required when resolving child via getNodeChild", () => {
        const schema = {
            $schema: "draft-07",
            type: "object",
            required: ["x"],
            properties: {
                a: { type: "number" }
            },
            dependencies: {
                a: ["b"]
            }
        };
        const node = compileSchema(schema);

        node.getNodeChild("a", { a: 1 });
        assert.deepEqual(schema.required, ["x"]);
        assert.equal(node.validate({ x: 1 }).valid, true);
    });
});
