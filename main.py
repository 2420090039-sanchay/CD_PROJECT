from lexer import tokenize
from parser import parse
from pseudocode_generator import generate_pseudocode
from tac_generator import generate_tac
from ast_printer import print_ast
from ast_nodes import ProgramNode

print("Enter statements (type END to stop):")

lines = []

while True:
    line = input()

    if line.upper() == "END":
        break

    lines.append(line)

program = ProgramNode()

for line in lines:
    node = parse(line)

    if node:
        program.add_statement(node)

print("\nTOKENS:")

for line in lines:
    print(tokenize(line))

print("\nAST:")

for stmt in program.statements:
    print(print_ast(stmt))

print("\nPSEUDOCODE:")

for stmt in program.statements:
    print(generate_pseudocode(stmt))

print("\nTHREE ADDRESS CODE:")

for stmt in program.statements:
    print(generate_tac(stmt))