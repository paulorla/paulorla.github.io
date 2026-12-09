#include <stdio.h>
#include <stdint.h>

int main(){
	int v1;
	int32_t v2;

	//this may nor work according to the ISO Standard
	v1 = 12345678;
	//this is safe
	v2 = 12345678;

	printf("%d %d\n", v1, v2);

	return 0;
}