from flask import Flask, render_template, request, jsonify
import time
import tac_generator
from lexer import tokenize
from parser import parse
from ast_printer import print_ast
from pseudocode_generator import generate_pseudocode
from tac_generator import generate_tac
from ast_nodes import InputNode, PrintNode, ArithmeticNode, IfNode, IfElseNode, LoopNode

app = Flask(__name__, static_folder="static", template_folder="templates")

KEYWORDS = {
    "input",
    "read",
    "print",
    "display",
    "if",
    "else",
    "otherwise",
    "repeat",
    "times",
    "then",
    "greater",
    "less",
    "than",
}

OPERATORS = {"<", ">", "=", "+", "-", "*", "/", "goto"}


def token_type(token):
    if token in OPERATORS:
        return "Operator"
    if token in KEYWORDS:
        return "Keyword"
    if token.isdigit():
        return "Number"
    if token.isalpha():
        return "Identifier"
    return "Symbol"


def ast_to_json(node):
    if isinstance(node, InputNode):
        return {
            "label": "INPUT",
            "children": [{"label": node.variable}],
        }

    if isinstance(node, PrintNode):
        return {
            "label": "PRINT",
            "children": [{"label": node.value}],
        }

    if isinstance(node, ArithmeticNode):
        return {
            "label": "ARITHMETIC",
            "children": [
                {"label": node.left},
                {"label": node.operation},
                {"label": node.right},
            ],
        }

    if isinstance(node, IfNode):
        return {
            "label": "IF",
            "children": [
                {"label": node.left},
                {"label": node.operator},
                {"label": node.right},
                {"label": f"PRINT {node.true_action}"},
            ],
        }

    if isinstance(node, IfElseNode):
        return {
            "label": "IF ELSE",
            "children": [
                {"label": node.left},
                {"label": node.operator},
                {"label": node.right},
                {"label": f"TRUE -> PRINT {node.true_action}"},
                {"label": f"FALSE -> PRINT {node.false_action}"},
            ],
        }

    if isinstance(node, LoopNode):
        return {
            "label": "LOOP",
            "children": [
                {"label": f"COUNT = {node.count}"},
                {"label": f"PRINT {node.action}"},
            ],
        }

    return {"label": "UNKNOWN"}


def derive_symbol_table(parsed_nodes):
    symbols = {}

    def add_symbol(name, category):
        if name and name not in symbols:
            symbols[name] = {
                "identifier": name,
                "category": category,
                "scope": "Global",
            }

    for node in parsed_nodes:
        if isinstance(node, InputNode):
            add_symbol(node.variable, "Variable")
        elif isinstance(node, PrintNode):
            if node.value.isalpha():
                add_symbol(node.value, "Variable")
            elif node.value.isdigit():
                add_symbol(node.value, "Literal")
        elif isinstance(node, ArithmeticNode):
            add_symbol(node.left, "Variable")
            add_symbol(node.right, "Variable")
        elif isinstance(node, IfNode):
            add_symbol(node.left, "Variable")
            add_symbol(node.right, "Variable")
        elif isinstance(node, IfElseNode):
            add_symbol(node.left, "Variable")
            add_symbol(node.right, "Variable")
        elif isinstance(node, LoopNode):
            if node.action.isalpha():
                add_symbol(node.action, "Variable")
            if node.count.isdigit():
                add_symbol(node.count, "Literal")

    return sorted(symbols.values(), key=lambda item: item["identifier"])


def count_ast_nodes(node):
    if node is None:
        return 0
    if isinstance(node, (InputNode, PrintNode)):
        return 1
    if isinstance(node, ArithmeticNode):
        return 3
    if isinstance(node, IfNode):
        return 4
    if isinstance(node, IfElseNode):
        return 5
    if isinstance(node, LoopNode):
        return 2
    return 1


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/compile", methods=["POST"])
def compile_code():
    payload = request.json or {}
    source = payload.get("source", "").strip()

    if not source:
        return jsonify(
            {
                "status": "failed",
                "message": "Please enter natural language statements to compile.",
            }
        )

    try:
        source_lines = [line.strip() for line in source.splitlines() if line.strip()]
        all_tokens = []
        parsed_nodes = []
        diagnostics = []

        start_time = time.perf_counter()
        tac_generator.temp_count = 1

        for index, line in enumerate(source_lines, start=1):
            line_tokens = tokenize(line)
            all_tokens.extend(
                [
                    {
                        "number": len(all_tokens) + i + 1,
                        "lexeme": token,
                        "type": token_type(token),
                        "line": index,
                    }
                    for i, token in enumerate(line_tokens)
                ]
            )

            node = parse(line)
            if node is None:
                diagnostics.append(line)
            else:
                parsed_nodes.append(node)

        if diagnostics:
            return jsonify(
                {
                    "status": "failed",
                    "message": "Unsupported grammar. Please enter a supported statement.",
                    "errors": diagnostics,
                }
            )

        ast_strings = [print_ast(node).strip() for node in parsed_nodes]
        pseudocode_values = [generate_pseudocode(node).strip() for node in parsed_nodes]
        tac_values = [generate_tac(node).strip() for node in parsed_nodes]

        compiled_pseudocode = "\n\n".join(pseudocode_values).strip()
        compiled_tac = "\n\n".join(tac_values).strip()
        compiled_ast = "\n\n".join(ast_strings).strip()
        compiled_tree = [ast_to_json(node) for node in parsed_nodes]

        total_tac_lines = len([line for line in compiled_tac.splitlines() if line.strip()])
        elapsed_ms = int((time.perf_counter() - start_time) * 1000)

        response = {
            "status": "success",
            "message": "Compilation successful.",
            "tokens": all_tokens,
            "ast_text": compiled_ast,
            "ast_tree": compiled_tree,
            "pseudocode": compiled_pseudocode,
            "tac": compiled_tac,
            "symbol_table": derive_symbol_table(parsed_nodes),
            "statistics": {
                "tokenCount": len(all_tokens),
                "statementCount": len(parsed_nodes),
                "astNodeCount": sum(count_ast_nodes(node) for node in parsed_nodes),
                "tacInstructionCount": total_tac_lines,
                "compilationTimeMs": elapsed_ms,
            },
        }

        return jsonify(response)
    except Exception as exc:
        return (
            jsonify(
                {
                    "status": "failed",
                    "message": "Compilation failed due to server error.",
                    "errors": [str(exc)],
                }
            ),
            500,
        )


if __name__ == "__main__":
    app.run(port=5000, debug=True)
