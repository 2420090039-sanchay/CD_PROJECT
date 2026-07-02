from ast_nodes import *

def print_ast(node):

    if isinstance(node, InputNode):
        return f"\nINPUT\n└── {node.variable}\n"

    if isinstance(node, PrintNode):
        return f"\nPRINT\n└── {node.value}\n"

    if isinstance(node, ArithmeticNode):

        op_names = {
            "+": "ADD",
            "-": "SUBTRACT",
            "*": "MULTIPLY",
            "/": "DIVIDE"
        }

        return f"""
{op_names[node.operation]}
├── {node.left}
└── {node.right}
"""

    if isinstance(node, IfNode):

        return f"""
IF
├── {node.left}
├── {node.operator}
├── {node.right}
└── PRINT {node.true_action}
"""

    if isinstance(node, IfElseNode):

        return f"""
IF ELSE
├── {node.left}
├── {node.operator}
├── {node.right}
├── TRUE → PRINT {node.true_action}
└── FALSE → PRINT {node.false_action}
"""

    if isinstance(node, LoopNode):

        return f"""
LOOP
├── COUNT = {node.count}
└── PRINT {node.action}
"""

    return "Invalid AST"